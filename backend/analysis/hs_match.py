"""Serbest metin ürün tanımını HS koduna eşler (içerik tabanlı öneri mantığı).

TF-IDF + kosinüs benzerliği. Türkçe eklerden etkilenmemek için kelime yerine
karakter n-gram'ları kullanılır: "kupalar", "kupası" ve "kupa" ortak n-gram'lar paylaşır.
"""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def tr_lower(s: str) -> str:
    return s.replace("I", "ı").replace("İ", "i").lower()


class HSMatcher:
    def __init__(self, products):
        self.products = products.reset_index(drop=True)
        docs = (products.name_tr + " " + products.keywords).tolist()
        self.vec = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), preprocessor=tr_lower)
        self.matrix = self.vec.fit_transform(docs)

    def match(self, query: str, top: int = 5):
        sims = cosine_similarity(self.vec.transform([query]), self.matrix)[0]
        order = sims.argsort()[::-1][:top]
        return [
            {"hs": self.products.hs4[i], "name": self.products.name_tr[i], "score": round(float(sims[i]), 3)}
            for i in order
        ]
