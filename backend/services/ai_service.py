from io import BytesIO
from PIL import Image, UnidentifiedImageError
from models.image_model import classify_image
from models.sentiment_model import predict_sentiment

ALLOWED_IMAGE_FORMATS = {'JPEG', 'PNG'}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


def run_sentiment_analysis(text: str) -> dict:
    """Validate and run sentiment analysis for input text."""
    return predict_sentiment(text)


def process_and_classify_image(file_storage) -> dict:
    """Validate an uploaded image stream safely with Pillow and classify it."""
    raw_bytes = file_storage.read(MAX_IMAGE_BYTES + 1)
    if not raw_bytes:
        raise ValueError('Uploaded image file is empty')
    if len(raw_bytes) > MAX_IMAGE_BYTES:
        raise ValueError('Image exceeds maximum allowed size of 5 MB')

    try:
        with Image.open(BytesIO(raw_bytes)) as probe:
            img_format = (probe.format or '').upper()
            probe.verify()
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise ValueError('Invalid or corrupt image file') from exc

    if img_format not in ALLOWED_IMAGE_FORMATS:
        raise ValueError('Only JPEG and PNG images are allowed')

    with Image.open(BytesIO(raw_bytes)) as decoded:
        rgb_image = decoded.convert('RGB')
        result = classify_image(rgb_image)
        result['details']['format'] = img_format
        return result
