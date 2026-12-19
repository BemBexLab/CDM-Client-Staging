#!/bin/bash
# Quick diagnostic script for HubSpot issues

echo "🔍 HubSpot Integration Diagnostic Script"
echo "========================================"
echo ""

# Check 1: Token in .env.local
echo "1️⃣ Checking .env.local for HUBSPOT_ACCESS_TOKEN..."
if grep -q "HUBSPOT_ACCESS_TOKEN" .env.local; then
    echo "✅ HUBSPOT_ACCESS_TOKEN found in .env.local"
    echo "HUBSPOT_ACCESS_TOKEN is set (value hidden)."
else
    echo "❌ HUBSPOT_ACCESS_TOKEN NOT found in .env.local"
    echo "   Add this line to .env.local:"
    echo "   HUBSPOT_ACCESS_TOKEN=YOUR_HUBSPOT_PRIVATE_APP_TOKEN"
fi
echo ""

# Check 2: docker-compose.yml has the token
echo "2️⃣ Checking docker-compose.yml configuration..."
if grep -q "HUBSPOT_ACCESS_TOKEN" docker-compose.yml; then
    echo "✅ HUBSPOT_ACCESS_TOKEN configured in docker-compose.yml"
else
    echo "❌ HUBSPOT_ACCESS_TOKEN NOT in docker-compose.yml frontend environment"
    echo "   Add this to frontend service environment section:"
    echo "Set HUBSPOT_ACCESS_TOKEN in docker-compose.yml (value hidden)."
fi
echo ""

# Check 3: Docker containers running
echo "3️⃣ Checking Docker containers..."
if docker ps | grep -q "cdm_frontend"; then
    echo "✅ Frontend container is running"
    
    # Check 4: Token inside container
    echo ""
    echo "4️⃣ Checking if token is set inside container..."
    if docker exec cdm_frontend sh -c 'test -n "$HUBSPOT_ACCESS_TOKEN"'; then
        echo "✅ HUBSPOT_ACCESS_TOKEN is set in container"
        echo "   HUBSPOT_ACCESS_TOKEN is set (value hidden)."
    else
        echo "❌ HUBSPOT_ACCESS_TOKEN NOT set in container"
        echo "   Action: Rebuild containers with: docker-compose down && docker-compose up -d --build"
    fi
else
    echo "❌ Frontend container not running"
    echo "   Start containers with: docker-compose up -d"
fi
echo ""

# Check 5: Check recent logs
echo "5️⃣ Checking recent HubSpot logs..."
echo "   (Last 20 relevant log lines)"
echo ""
docker logs --tail 50 cdm_frontend 2>/dev/null | grep -i hubspot | tail -20 || echo "❌ No HubSpot logs found"
echo ""

echo "========================================"
echo "🔗 If issues persist, check the full logs with:"
echo "   docker logs cdm_frontend | grep HubSpot"
echo ""
echo "📖 For detailed troubleshooting guide, see:"
echo "   HUBSPOT_TROUBLESHOOTING.md"
