# App web: clasificador de tumores cerebrales

Subes una resonancia magnética cerebral y la app muestra, lado a lado, la clase
(glioma, meningioma, sin tumor, hipófisis) y las probabilidades que dan dos modelos:

- `brain_tumor_resnet50.pth`: ResNet-50 preentrenada y ajustada (`../train_resnet50.py`).
- `modelo_desde_cero.pth`: ResNet-18 entrenada desde cero con nuestro optimizador con momento
  y la mejor configuración de la búsqueda TPE (`../semana5/Semana5_Colab.ipynb`).

Si solo está uno de los dos archivos, la app funciona con ese modelo. La forma más sencilla
de generarlos y abrir la app es ejecutar el notebook de la semana 5 en Colab.

> Proyecto académico. No es una herramienta de diagnóstico médico.

## Opción A: Google Colab (rápida, enlace temporal)

1. Sube `app.py` y los modelos (`brain_tumor_resnet50.pth`, `modelo_desde_cero.pth`) a la
   misma carpeta del entorno (o ejecuta la última celda del notebook de la semana 5).
2. En una celda:
   ```
   !pip install -q gradio
   !python app.py
   ```
3. Abre el enlace `https://....gradio.live` que aparece. Dura unas 72 h
   y deja de funcionar al desconectar el entorno.

## Opción B: Hugging Face Spaces (gratis y permanente)

1. Crea una cuenta en https://huggingface.co y un *Space* nuevo con SDK **Gradio**
   (hardware gratuito *CPU basic*).
2. Sube al Space: `app.py`, `requirements.txt` y los dos modelos
   (~95 MB y ~45 MB; la web de Hugging Face los acepta directamente).
3. El Space se construye solo y queda disponible en
   `https://huggingface.co/spaces/<usuario>/<nombre>`.

## Opción C: en tu ordenador

```
pip install -r requirements.txt
python app.py
```

y abre http://127.0.0.1:7860. Con `MODEL_RESNET50=...` y `MODEL_DESDE_CERO=...` puedes
indicar otra ubicación de los modelos.
