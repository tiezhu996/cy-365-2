from django.urls import path
from domain.views import health, overview, kpi_trend

urlpatterns = [
    path("health", health),
    path("api/health", health),
    path("overview", overview),
    path("api/overview", overview),
    path("kpi-trend", kpi_trend),
    path("api/kpi-trend", kpi_trend),
]
