from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

_analyzer = SentimentIntensityAnalyzer()


def predict_sentiment(text: str) -> dict:
    """Analyze text sentiment with VADER and return label, score, and breakdown."""
    scores = _analyzer.polarity_scores(text)
    compound = scores['compound']

    if compound >= 0.05:
        label = 'positive'
        confidence = min(0.99, round(0.55 + compound * 0.44, 2))
    elif compound <= -0.05:
        label = 'negative'
        confidence = min(0.99, round(0.55 + abs(compound) * 0.44, 2))
    else:
        label = 'neutral'
        confidence = round(max(0.5, 1.0 - abs(compound) * 2), 2)

    return {
        'text': text,
        'label': label,
        'score': confidence,
        'compound': round(compound, 4),
        'breakdown': {
            'positive': round(scores['pos'], 4),
            'neutral': round(scores['neu'], 4),
            'negative': round(scores['neg'], 4),
        },
    }
