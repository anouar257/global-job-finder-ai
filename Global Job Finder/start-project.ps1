# Script de démarrage pour Global Job Finder
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Global Job Finder - Démarrage Docker" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Vérifier si Docker est en cours d'exécution
Write-Host "Vérification de Docker..." -ForegroundColor Yellow
try {
    docker info | Out-Null
    Write-Host "✓ Docker est en cours d'exécution" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker n'est pas en cours d'exécution!" -ForegroundColor Red
    Write-Host "Veuillez démarrer Docker Desktop et réessayer." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Arrêt des conteneurs existants..." -ForegroundColor Yellow
docker-compose down

Write-Host ""
Write-Host "Construction et démarrage des services..." -ForegroundColor Yellow
Write-Host "Cela peut prendre plusieurs minutes lors de la première exécution." -ForegroundColor Gray
Write-Host ""

docker-compose up --build

Write-Host ""
Write-Host "Services arrêtés." -ForegroundColor Yellow
