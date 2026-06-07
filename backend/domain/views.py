from django.http import JsonResponse
from .services import get_overview, get_kpi_trend

def health(_request):
    return JsonResponse({"status": "ok"})

def overview(_request):
    return JsonResponse(get_overview())

def kpi_trend(request):
    label = request.GET.get("label", "")
    return JsonResponse(get_kpi_trend(label))
