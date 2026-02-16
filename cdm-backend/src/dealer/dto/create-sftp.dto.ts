import { IsNotEmpty, Matches, MinLength } from 'class-validator';

export class CreateSftpDto {
    @IsNotEmpty()
    @Matches(/^[a-zA-Z0-9]{3,30}$/, { message: 'Username must be alphanumeric and 3-30 chars' })
    username: string;

    @IsNotEmpty()
    @MinLength(8, { message: 'Password must be at least 8 characters' })
    password: string;
}
