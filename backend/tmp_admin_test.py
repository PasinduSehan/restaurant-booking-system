import json
import urllib.request
import urllib.error

base = 'http://localhost:5000'
creds = {'email': 'admin@example.com', 'password': 'admin123'}
req = urllib.request.Request(
    base + '/api/login',
    data=json.dumps(creds).encode('utf-8'),
    headers={'Content-Type': 'application/json'},
)
try:
    resp = urllib.request.urlopen(req, timeout=10)
    body = json.loads(resp.read().decode('utf-8'))
    print('login', body)
    token = body['access_token']
    for path in ['/api/admin/dashboard', '/api/admin/bookings', '/api/tables']:
        req2 = urllib.request.Request(
            base + path,
            headers={'Authorization': f'Bearer {token}'},
        )
        try:
            r2 = urllib.request.urlopen(req2, timeout=10)
            print('\n' + path)
            print(json.dumps(json.loads(r2.read().decode('utf-8')), indent=2))
        except urllib.error.HTTPError as e:
            print('\n' + path, 'ERROR', e.code, e.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print('login error', e.code, e.read().decode('utf-8'))
except Exception as e:
    print('other', e)
