import base64, io, re
import joblib
from flask import Flask, render_template, request, jsonify
from wordcloud import WordCloud
from Sastrawi.Stemmer.StemmerFactory import StemmerFactory
from Sastrawi.StopWordRemover.StopWordRemoverFactory import StopWordRemoverFactory

app = Flask(__name__, static_folder='public/static', static_url_path='/static')
model = joblib.load('model.joblib')
negasi = {'tidak', 'bukan', 'kurang', 'belum', 'jangan', 'tak', 'tanpa'}
stopword = set(StopWordRemoverFactory().get_stop_words()) - negasi
stemmer = StemmerFactory().create_stemmer()

def preprocess(teks):
    teks = teks.lower()
    teks = re.sub(r'http\S+|@\w+', ' ', teks)
    teks = re.sub(r'[^a-z\s]', ' ', teks)
    return ' '.join(stemmer.stem(k) for k in teks.split() if k not in stopword)

def buat_wordcloud(teks, positif):
    warna = ['#0f7b5f', '#16a37b', '#4d7c0f'] if positif else ['#b4233c', '#e0455e', '#c2410c']
    wc = WordCloud(width=800, height=400, background_color='white', collocations=False,
                   color_func=lambda word, **k: warna[len(word) % 3]).generate(teks)
    buf = io.BytesIO()
    wc.to_image().save(buf, 'PNG')
    return base64.b64encode(buf.getvalue()).decode()

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/prediksi', methods=['POST'])
def prediksi():
    data = request.get_json()
    bersih = preprocess(data.get('teks', ''))
    if not any(k in model['tfidf'].vocabulary_ for k in bersih.split()):
        return jsonify(error='Kalimat belum dikenali. Tulis ulasan berbahasa Indonesia yang lebih lengkap.'), 400
    positif = int(model.predict([bersih])[0]) == 1
    label = 'positif' if positif else 'negatif'
    # WordCloud = gabungan ulasan pengguna dengan sentimen yang sama
    gabungan = ' '.join(data.get('riwayat', {}).get(label, []) + [bersih])
    return jsonify(sentimen=label, bersih=bersih, gambar=buat_wordcloud(gabungan, positif))

if __name__ == '__main__':
    app.run(debug=True)
