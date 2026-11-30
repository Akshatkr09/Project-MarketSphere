from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    assert client.get('/health').json()['status'] == 'ok'

def test_pricing_quote():
    r = client.post('/pricing/quote', json={'unit_price': 1000, 'quantity': 2, 'discount_percent': 10, 'commission_percent': 10})
    assert r.status_code == 200
    assert r.json() == {'gross': 2000.0, 'discount': 200.0, 'net': 1800.0, 'commission': 180.0, 'seller_payout': 1620.0, 'currency': 'INR'}

def test_pricing_rejects_invalid_percent():
    assert client.post('/pricing/quote', json={'unit_price': 100, 'discount_percent': 99}).status_code == 422

def test_recommendations_use_viewed_category():
    r = client.post('/recommendations', json={'viewed_categories':['Home'],'catalog':[{'id':'a','category':'Home','price':12},{'id':'b','category':'Tech','price':5}]})
    assert r.json()['strategy'] == 'viewed-category-match'
    assert [x['id'] for x in r.json()['items']] == ['a']

def test_recommendations_have_explainable_fallback():
    r = client.post('/recommendations', json={'catalog':[{'id':'b','category':'Tech','price':15},{'id':'a','category':'Home','price':12}]})
    assert r.json()['strategy'] == 'popular-catalog-fallback'
    assert r.json()['items'][0]['id'] == 'a'
