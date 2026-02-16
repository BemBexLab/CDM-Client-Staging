import { Injectable, ConflictException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { spawn } from 'child_process';
import { ConfigService } from '@nestjs/config';
// We'll use node-ssh for remote SSH execution when needed
// Install with: npm install node-ssh
import { NodeSSH } from 'node-ssh';

@Injectable()
export class SftpService {
    constructor(private prisma: PrismaService, private config: ConfigService) { }

    private async runCreateScript(username: string, password: string): Promise<{ code: number; stdout: string; stderr: string }> {
        const host = this.config.get<string>('SFTP_SERVER_HOST');
        const baseScript = '/usr/local/bin/create-dealer-sftp.sh';

        // If no remote host configured or host points to localhost, run locally
        if (!host || host === '127.0.0.1' || host === 'localhost') {
            return new Promise((resolve, reject) => {
                const child = spawn('sudo', [baseScript, username, password], { stdio: ['ignore', 'pipe', 'pipe'] });

                let stdout = '';
                let stderr = '';

                child.stdout.on('data', (chunk) => (stdout += chunk.toString()));
                child.stderr.on('data', (chunk) => (stderr += chunk.toString()));

                child.on('error', (err) => reject(err));
                child.on('close', (code) => resolve({ code: code ?? 0, stdout, stderr }));
            });
        }

        // Remote execution via SSH
        const ssh = new NodeSSH();
        const sshUser = this.config.get<string>('SFTP_SERVER_USER');
        const sshPass = this.config.get<string>('SFTP_SERVER_PASSWORD');
        const sshKeyPath = this.config.get<string>('SFTP_SERVER_PRIVATE_KEY_PATH');

        try {
            if (sshKeyPath) {
                await ssh.connect({ host, username: sshUser, privateKey: sshKeyPath });
            } else if (sshPass) {
                await ssh.connect({ host, username: sshUser, password: sshPass });
            } else {
                throw new Error('No SSH credentials provided for remote SFTP server');
            }

            // Build a safely-escaped command. We still must trust the script exists server-side.
            // Use single quotes around args and escape any existing single quotes in inputs.
            const esc = (s: string) => `'${s.replace(/'/g, "'\\''")}'`;
            const cmd = `sudo ${baseScript} ${esc(username)} ${esc(password)}`;

            const result = await ssh.execCommand(cmd, { cwd: '/' });

            // Close connection
            ssh.dispose();

            // node-ssh returns { stdout, stderr, code } in some versions, but execCommand returns stdout/stderr only
            const code = (result as any).code ?? (result.stderr ? 1 : 0);
            return { code, stdout: result.stdout || '', stderr: result.stderr || '' };
        } catch (err: any) {
            try { ssh.dispose(); } catch (_) { }
            throw err;
        }
    }

    async createSftpForDealer(dealerId: string, username: string, password: string) {
        if (!dealerId) throw new BadRequestException('Missing dealer id');

        // Check username uniqueness
        const existingUser = await this.prisma.dealer.findUnique({ where: { sftpUsername: username } });
        if (existingUser) {
            throw new ConflictException('Username already in use');
        }

        // Fetch dealer record and enforce one account per dealer
        const dealer = await this.prisma.dealer.findUnique({ where: { id: dealerId } });
        if (!dealer) throw new BadRequestException('Dealer not found');
        if (dealer.sftpUsername) {
            throw new ConflictException('Dealer already has an SFTP account');
        }

        // Run creation script on the server
        let result;
        try {
            result = await this.runCreateScript(username, password);
        } catch (err) {
            throw new InternalServerErrorException('Failed to execute creation script');
        }

        if (result.code !== 0) {
            const msg = result.stderr || result.stdout || 'Script failed with non-zero exit code';
            throw new InternalServerErrorException(`SFTP creation failed: ${msg}`);
        }

        // Persist sftp username and password to dealer record
        // NOTE: Storing passwords in plaintext is a security risk. This implementation
        // follows the request to persist the SFTP password to `sftp_password`. If
        // you want to secure this, consider encrypting the password or storing a
        // hash instead and clearly document/limit access to this field.
        try {
            await this.prisma.dealer.update({
                where: { id: dealerId },
                data: { sftpUsername: username, sftpPassword: password },
            });
        } catch (err: any) {
            // If DB reported unique constraint violation, map to conflict
            if (err?.code === 'P2002') {
                throw new ConflictException('Username already in use');
            }
            throw new InternalServerErrorException('Failed to save SFTP credentials to DB');
        }

        return { ok: true };
    }

    async isUsernameAvailable(username: string) {
        if (!username) return { available: false };
        const existing = await this.prisma.dealer.findUnique({ where: { sftpUsername: username } });
        return { available: !existing };
    }

    private async runChangePasswordScript(username: string, newPassword: string): Promise<{ code: number; stdout: string; stderr: string }> {
        const host = this.config.get<string>('SFTP_SERVER_HOST');

        // Command to change password using chpasswd
        const passwordChangeCmd = `echo "${username}:${newPassword}" | sudo chpasswd`;

        // If no remote host configured or host points to localhost, run locally
        if (!host || host === '127.0.0.1' || host === 'localhost') {
            return new Promise((resolve, reject) => {
                const child = spawn('bash', ['-c', passwordChangeCmd], { stdio: ['ignore', 'pipe', 'pipe'] });

                let stdout = '';
                let stderr = '';

                child.stdout.on('data', (chunk) => (stdout += chunk.toString()));
                child.stderr.on('data', (chunk) => (stderr += chunk.toString()));

                child.on('error', (err) => reject(err));
                child.on('close', (code) => resolve({ code: code ?? 0, stdout, stderr }));
            });
        }

        // Remote execution via SSH
        const ssh = new NodeSSH();
        const sshUser = this.config.get<string>('SFTP_SERVER_USER');
        const sshPass = this.config.get<string>('SFTP_SERVER_PASSWORD');
        const sshKeyPath = this.config.get<string>('SFTP_SERVER_PRIVATE_KEY_PATH');

        try {
            if (sshKeyPath) {
                await ssh.connect({ host, username: sshUser, privateKey: sshKeyPath });
            } else if (sshPass) {
                await ssh.connect({ host, username: sshUser, password: sshPass });
            } else {
                throw new Error('No SSH credentials provided for remote SFTP server');
            }

            // Execute the password change command
            const result = await ssh.execCommand(passwordChangeCmd, { cwd: '/' });

            // Close connection
            ssh.dispose();

            const code = (result as any).code ?? (result.stderr ? 1 : 0);
            return { code, stdout: result.stdout || '', stderr: result.stderr || '' };
        } catch (err: any) {
            try { ssh.dispose(); } catch (_) { }
            throw err;
        }
    }

    async changeSftpPassword(dealerId: string, newPassword: string) {
        if (!dealerId) throw new BadRequestException('Missing dealer id');
        if (!newPassword || newPassword.length < 8) {
            throw new BadRequestException('Password must be at least 8 characters');
        }

        // Fetch dealer and verify they have an SFTP account
        const dealer = await this.prisma.dealer.findUnique({ where: { id: dealerId } });
        if (!dealer) throw new BadRequestException('Dealer not found');
        if (!dealer.sftpUsername) {
            throw new BadRequestException('No SFTP account found for this dealer');
        }

        // Run password change script on the server
        let result;
        try {
            result = await this.runChangePasswordScript(dealer.sftpUsername, newPassword);
        } catch (err) {
            throw new InternalServerErrorException('Failed to execute password change script');
        }

        if (result.code !== 0) {
            const msg = result.stderr || result.stdout || 'Script failed with non-zero exit code';
            throw new InternalServerErrorException(`Password change failed: ${msg}`);
        }

        // Update password in database
        try {
            await this.prisma.dealer.update({
                where: { id: dealerId },
                data: { sftpPassword: newPassword },
            });
        } catch (err: any) {
            throw new InternalServerErrorException('Failed to update password in DB');
        }

        return { ok: true };
    }
}