from PIL import Image, ImageStat


def classify_image(image: Image.Image) -> dict:
    """Classify an RGB Pillow image using color, luminance, and contrast features."""
    width, height = image.size
    resized = image.resize((128, 128))
    stat = ImageStat.Stat(resized)
    r_mean, g_mean, b_mean = stat.mean[:3]
    r_std, g_std, b_std = stat.stddev[:3]

    brightness = (0.299 * r_mean + 0.587 * g_mean + 0.114 * b_mean) / 255.0
    avg_std = (r_std + g_std + b_std) / 3.0
    channel_spread = max(r_mean, g_mean, b_mean) - min(r_mean, g_mean, b_mean)

    if brightness < 0.25:
        label = 'night_or_dark_scene'
        confidence = min(0.96, round(0.76 + (0.25 - brightness) * 0.8, 2))
    elif channel_spread < 12 and avg_std > 45:
        label = 'high_contrast_monochrome'
        confidence = min(0.95, round(0.74 + min(avg_std, 90) / 450, 2))
    elif g_mean > r_mean + 15 and g_mean > b_mean + 15:
        label = 'nature_or_foliage'
        confidence = min(0.96, round(0.75 + min(g_mean - max(r_mean, b_mean), 80) / 400, 2))
    elif b_mean > r_mean + 15 and b_mean > g_mean + 5:
        label = 'sky_or_water_scene'
        confidence = min(0.96, round(0.75 + min(b_mean - r_mean, 80) / 400, 2))
    elif r_mean > b_mean + 25 and brightness > 0.45:
        label = 'warm_sunset_or_portrait'
        confidence = min(0.95, round(0.74 + min(r_mean - b_mean, 90) / 450, 2))
    elif brightness > 0.78 and avg_std < 45:
        label = 'minimal_bright_graphic'
        confidence = min(0.94, round(0.72 + (brightness - 0.7) * 0.7, 2))
    else:
        label = 'balanced_indoor_or_object'
        confidence = round(0.78 + min(avg_std, 60) / 400, 2)

    return {
        'label': label,
        'confidence': confidence,
        'details': {
            'width': width,
            'height': height,
            'brightness': round(brightness, 3),
            'dominant_rgb': [round(r_mean), round(g_mean), round(b_mean)],
        },
    }
