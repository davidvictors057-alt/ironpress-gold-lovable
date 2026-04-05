# MediaPipe Pose Landmarker Model

Este diretório deve conter o modelo `pose_landmarker_lite.task` para análise biomecânica.

## Download

Baixe o modelo oficial do MediaPipe:

```bash
# Opção 1: Download direto
wget https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task

# Opção 2: Usando curl
curl -O https://storage.googleapis.com/mediapipe-models/pose_landmarker_lite/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task
```

Coloque o arquivo `pose_landmarker_lite.task` neste diretório (`public/models/`).

## Estrutura esperada

```
public/
└── models/
    └── pose_landmarker_lite.task  ← Modelo MediaPipe (obrigatório)
```

## Alternativa: Modelo completo

Para maior precisão (mas arquivo maior), use:
- `pose_landmarker_heavy.task` (25 MB) — melhor precisão
- `pose_landmarker_full.task` (13 MB) — equilíbrio

Ajuste o caminho em `src/services/biomech/poseLandmarkerService.ts` se usar outro modelo.

## Referência

- [MediaPipe Pose Documentation](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker)
- [Model Card](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.tflite)
