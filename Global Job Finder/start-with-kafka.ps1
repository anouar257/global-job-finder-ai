# Script PowerShell pour démarrer Global Job Finder avec Kafka
# Auteur: Anouar Mountade
# Date: Novembre 2025

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  GLOBAL JOB FINDER AI - AVEC KAFKA   " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🚀 Démarrage de tous les services..." -ForegroundColor Green
Write-Host ""

# Vérifier que Docker est lancé
$dockerRunning = docker info 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker n'est pas lancé!" -ForegroundColor Red
    Write-Host "   Veuillez démarrer Docker Desktop et réessayer." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Docker est actif" -ForegroundColor Green
Write-Host ""

# Arrêter les anciens containers
Write-Host "🛑 Arrêt des anciens containers..." -ForegroundColor Yellow
docker-compose down 2>&1 | Out-Null

# Lancer tous les services
Write-Host "🔨 Construction et démarrage des services..." -ForegroundColor Cyan
Write-Host "   (Cela peut prendre 2-3 minutes la première fois)" -ForegroundColor Gray
Write-Host ""

docker-compose up --build -d

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "✅ TOUS LES SERVICES SONT LANCÉS!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "📊 Services disponibles:" -ForegroundColor Cyan
    Write-Host "   • MySQL Database       : localhost:3306" -ForegroundColor White
    Write-Host "   • Zookeeper           : localhost:2181 ⭐ NOUVEAU" -ForegroundColor White
    Write-Host "   • Kafka Broker        : localhost:9092 ⭐ NOUVEAU" -ForegroundColor White
    Write-Host "   • AI Service          : http://localhost:8000" -ForegroundColor White
    Write-Host "   • Auth Service        : http://localhost:9000" -ForegroundColor White
    Write-Host "   • Job Portal Service  : http://localhost:8080" -ForegroundColor White
    Write-Host "   • Notification Service: http://localhost:9100 ⭐ NOUVEAU" -ForegroundColor White
    Write-Host "   • Frontend (Angular)  : http://localhost:4200" -ForegroundColor White
    Write-Host ""
    
    Write-Host "🔍 Documentation:" -ForegroundColor Cyan
    Write-Host "   • Swagger Job Portal  : http://localhost:8080/swagger-ui.html" -ForegroundColor White
    Write-Host "   • Swagger Notifications: http://localhost:9100/swagger-ui.html" -ForegroundColor White
    Write-Host "   • AI Service Docs     : http://localhost:8000/docs" -ForegroundColor White
    Write-Host ""
    
    Write-Host "📚 Guides disponibles:" -ForegroundColor Cyan
    Write-Host "   • KAFKA_NOTIFICATIONS_GUIDE.md - Guide complet" -ForegroundColor White
    Write-Host "   • IMPLEMENTATION_SUMMARY.md    - Résumé technique" -ForegroundColor White
    Write-Host "   • backend/notification-service/README.md" -ForegroundColor White
    Write-Host ""
    
    Write-Host "🧪 Tester le système:" -ForegroundColor Cyan
    Write-Host '   curl -X POST http://localhost:9100/api/preferences \' -ForegroundColor Gray
    Write-Host '     -H "Content-Type: application/json" \' -ForegroundColor Gray
    Write-Host '     -d ''{"userId":1,"email":"test@example.com",...}''' -ForegroundColor Gray
    Write-Host ""
    
    Write-Host "📋 Voir les logs:" -ForegroundColor Cyan
    Write-Host "   docker logs -f global-job-finder-notification" -ForegroundColor White
    Write-Host "   docker logs -f global-job-finder-backend" -ForegroundColor White
    Write-Host "   docker logs -f global-job-finder-kafka" -ForegroundColor White
    Write-Host ""
    
    Write-Host "⚠️  Attendre 30-60 secondes que tous les services démarrent..." -ForegroundColor Yellow
    Write-Host ""
    
} else {
    Write-Host ""
    Write-Host "❌ Erreur lors du démarrage!" -ForegroundColor Red
    Write-Host "   Vérifiez les logs avec: docker-compose logs" -ForegroundColor Yellow
    exit 1
}

# Proposer d'ouvrir le navigateur
Write-Host "🌐 Voulez-vous ouvrir l'interface dans le navigateur? (O/N)" -ForegroundColor Cyan
$response = Read-Host
if ($response -eq "O" -or $response -eq "o") {
    Start-Process "http://localhost:4200"
    Write-Host "✅ Navigateur ouvert sur http://localhost:4200" -ForegroundColor Green
}

Write-Host ""
Write-Host "Pour arrêter les services: .\stop-project.ps1" -ForegroundColor Gray
Write-Host ""
