# Script d'arrêt pour Global Job Finder
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Global Job Finder - Arrêt des services" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Arrêt de tous les conteneurs..." -ForegroundColor Yellow
docker-compose down

Write-Host ""
Write-Host "✓ Tous les services ont été arrêtés" -ForegroundColor Green
