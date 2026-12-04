# -*- coding: utf-8 -*-
"""
App web para clasificar resonancias magnéticas cerebrales en 4 clases
(glioma, meningioma, notumor, pituitary) y comparar dos modelos:

  1. ResNet-50 preentrenada en ImageNet y ajustada (transfer learning),
     entrenada con ../modelo_referencia/train_resnet50.py  ->  brain_tumor_resnet50.pth
  2. ResNet-18 entrenada desde cero con nuestro optimizador con momento y la
     mejor configuración de la búsqueda TPE (semana 4)  ->  modelo_desde_cero.pth
     (ambos modelos se generan con ../notebooks/semana5/Semana5_Colab.ipynb)

Uso:
  - Local / Hugging Face Spaces:  python app.py
  - Google Colab:                 !python app.py   (genera un enlace público)

Los modelos se buscan junto a este archivo o en MODEL_RESNET50 y
MODEL_DESDE_CERO. Si falta uno, la app funciona solo con el otro.
"""
import os

import gradio as gr
import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms

# Hugging Face Spaces con ZeroGPU exige marcar con @spaces.GPU la función que usa la GPU.
# Fuera de Hugging Face (Colab, local) el paquete no existe y el decorador no hace nada.
try:
    import spaces
    gpu = spaces.GPU
except ImportError:
    def gpu(fn):
        return fn

HERE = os.path.dirname(os.path.abspath(__file__))
RUTA_RESNET50 = os.environ.get('MODEL_RESNET50', os.path.join(HERE, 'brain_tumor_resnet50.pth'))
RUTA_DESDE_CERO = os.environ.get('MODEL_DESDE_CERO', os.path.join(HERE, 'modelo_desde_cero.pth'))

# Mismo orden que ImageFolder (alfabético) durante el entrenamiento
CLASSES = ['glioma', 'meningioma', 'notumor', 'pituitary']
NOMBRES = {
    'glioma': 'Glioma',
    'meningioma': 'Meningioma',
    'notumor': 'Sin tumor',
    'pituitary': 'Tumor de hipófisis (pituitario)',
}
# Por debajo de esta probabilidad se avisa de que la predicción es poco fiable
UMBRAL_CONFIANZA = 0.70

# En ZeroGPU la GPU solo se asigna dentro de las funciones con @spaces.GPU, pero los modelos
# pueden moverse a 'cuda' al cargar (Hugging Face gestiona ese paso).
EN_ZEROGPU = bool(os.environ.get('SPACES_ZERO_GPU'))
device = torch.device("cuda" if EN_ZEROGPU or torch.cuda.is_available() else "cpu")


# ---- Modelo 1: ResNet-50 preentrenada (RGB, 224 x 224, normalización ImageNet) ----
prep_resnet50 = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])


def cargar_resnet50(path):
    model = models.resnet50(weights=None)
    model.fc = nn.Sequential(nn.Dropout(0.3), nn.Linear(model.fc.in_features, len(CLASSES)))
    model.load_state_dict(torch.load(path, map_location='cpu'))
    return model.to(device).eval()


# ---- Modelo 2: ResNet-18 desde cero (escala de grises, 128 x 128) ----
def cargar_desde_cero(path):
    ck = torch.load(path, map_location='cpu')
    model = models.resnet18(weights=None, num_classes=len(CLASSES))
    model.conv1 = nn.Conv2d(1, 64, kernel_size=7, stride=2, padding=3, bias=False)
    model.load_state_dict(ck['state'])
    return model.to(device).eval(), ck


def prep_desde_cero(image, ck):
    # Mismo preprocesado que en las semanas 2-5: gris, redimensionado bilineal, normalización del entrenamiento
    size = ck['img_size']
    x = np.asarray(image.convert('L').resize((size, size), Image.BILINEAR), dtype=np.float32) / 255
    x = (torch.from_numpy(x)[None, None] - ck['mean']) / ck['std']
    return x


MODELOS = {}
if os.path.isfile(RUTA_RESNET50):
    MODELOS['resnet50'] = cargar_resnet50(RUTA_RESNET50)
if os.path.isfile(RUTA_DESDE_CERO):
    MODELOS['desde_cero'] = cargar_desde_cero(RUTA_DESDE_CERO)
if not MODELOS:
    raise FileNotFoundError(
        "No se encontró ningún modelo. Copia 'brain_tumor_resnet50.pth' y/o 'modelo_desde_cero.pth' "
        "junto a app.py, o indica sus rutas con MODEL_RESNET50 y MODEL_DESDE_CERO.")


@torch.no_grad()
def probabilidades(model, x):
    # Test-Time Augmentation: original + volteo horizontal
    x = x.to(device)
    p = (model(x).softmax(1) + model(torch.flip(x, dims=[3])).softmax(1)) / 2
    return p[0].cpu()


def resultado(probs):
    etiquetas = {NOMBRES[c]: float(p) for c, p in zip(CLASSES, probs)}
    top = int(probs.argmax())
    return etiquetas, CLASSES[top], float(probs[top])


@gpu
def predecir(image):
    vacio = {}
    if image is None:
        return vacio, vacio, "Sube una imagen de resonancia magnética."
    image = image.convert('RGB')
    salidas, lineas = {}, []
    for clave, titulo in [('resnet50', 'ResNet-50 preentrenada'), ('desde_cero', 'ResNet-18 desde cero')]:
        if clave not in MODELOS:
            salidas[clave] = vacio
            lineas.append(f"- **{titulo}:** modelo no disponible.")
            continue
        if clave == 'resnet50':
            probs = probabilidades(MODELOS[clave], prep_resnet50(image).unsqueeze(0))
        else:
            model, ck = MODELOS[clave]
            probs = probabilidades(model, prep_desde_cero(image, ck))
        salidas[clave], clase, conf = resultado(probs)
        aviso = " ⚠️ confianza baja" if conf < UMBRAL_CONFIANZA else ""
        lineas.append(f"- **{titulo}:** {NOMBRES[clase]} ({conf * 100:.1f} %){aviso}")
        salidas[clave + '_clase'] = clase

    texto = "\n".join(lineas)
    if 'resnet50_clase' in salidas and 'desde_cero_clase' in salidas:
        if salidas['resnet50_clase'] == salidas['desde_cero_clase']:
            texto += "\n\n✅ **Los dos modelos coinciden.**"
        else:
            texto += "\n\n⚠️ **Los modelos no coinciden:** conviene revisar el caso con un especialista."
    return salidas['resnet50'], salidas['desde_cero'], texto


DESCRIPCION = """
Sube una resonancia magnética cerebral (corte 2D) y compara la predicción de dos modelos:

| Modelo | Entrenamiento |
|---|---|
| **ResNet-50 preentrenada** | Pesos de ImageNet ajustados a las resonancias (*transfer learning*) |
| **ResNet-18 desde cero** | Sin preentrenar, con nuestro optimizador con momento y la mejor configuración encontrada con optimización bayesiana (TPE) |

> ⚠️ Proyecto académico (MEMAD, CUCEI). **No es una herramienta de diagnóstico médico.**
> Los modelos solo conocen estas 4 clases: ante cualquier otra imagen responderán igualmente una de ellas.
"""

with gr.Blocks(title="Clasificador de tumores cerebrales") as demo:
    gr.Markdown("# Clasificador de tumores cerebrales en MRI")
    gr.Markdown(DESCRIPCION)
    with gr.Row():
        with gr.Column(scale=1):
            entrada = gr.Image(type='pil', label="Resonancia magnética")
            with gr.Row():
                limpiar = gr.ClearButton(value="Limpiar")
                boton = gr.Button("Clasificar", variant="primary")
        with gr.Column(scale=1):
            salida_r50 = gr.Label(num_top_classes=4, label="ResNet-50 preentrenada")
            salida_cero = gr.Label(num_top_classes=4, label="ResNet-18 desde cero")
    resumen = gr.Markdown()
    boton.click(predecir, inputs=entrada, outputs=[salida_r50, salida_cero, resumen])
    limpiar.add([entrada, salida_r50, salida_cero, resumen])

if __name__ == '__main__':
    in_colab = 'COLAB_RELEASE_TAG' in os.environ
    demo.launch(share=in_colab)
