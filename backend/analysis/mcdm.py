"""Çok kriterli karar verme: AHP (ağırlık), TOPSIS (sıralama) ve duyarlılık analizi."""
import numpy as np

# Saaty rastgele tutarlılık indeksi (n = 1..10)
RI = [0, 0, 0, 0.58, 0.90, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49]


def ahp(pairwise):
    """İkili karşılaştırma matrisinden ağırlıklar (özvektör yöntemi) ve tutarlılık oranı (CR)."""
    A = np.asarray(pairwise, dtype=float)
    n = len(A)
    vals, vecs = np.linalg.eig(A)
    k = np.argmax(vals.real)
    w = np.abs(vecs[:, k].real)
    w = w / w.sum()
    ci = (vals[k].real - n) / (n - 1) if n > 2 else 0.0
    cr = ci / RI[n] if n > 2 else 0.0
    return {"weights": w.tolist(), "lambda_max": float(vals[k].real), "ci": float(ci), "cr": float(cr),
            "consistent": bool(cr < 0.10)}


def topsis(X, weights, benefit):
    """X: alternatif x kriter. benefit[j]=True ise büyük daha iyi. Dönen: yakınlık katsayısı (0-1)."""
    X = np.asarray(X, dtype=float)
    w = np.asarray(weights, dtype=float)
    w = w / w.sum()
    norm = np.sqrt((X ** 2).sum(axis=0))
    R = X / np.where(norm == 0, 1, norm)
    V = R * w
    b = np.asarray(benefit)
    ideal = np.where(b, V.max(axis=0), V.min(axis=0))
    anti = np.where(b, V.min(axis=0), V.max(axis=0))
    d_pos = np.sqrt(((V - ideal) ** 2).sum(axis=1))
    d_neg = np.sqrt(((V - anti) ** 2).sum(axis=1))
    return d_neg / np.where(d_pos + d_neg == 0, 1, d_pos + d_neg)


def sensitivity(X, weights, benefit, factors=(0.5, 0.75, 1.25, 1.5, 2.0)):
    """Her kriterin ağırlığı tek tek değiştirilir; birinci sıradaki alternatif değişiyor mu?
    lead: ilk analizdeki birincinin puanı − en yakın rakibin puanı (negatifse birinci değişmiştir; tornado grafiği için)."""
    w = np.asarray(weights, dtype=float)
    base = topsis(X, w, benefit)
    base_top = int(np.argmax(base))

    def lead(s):
        others = np.delete(s, base_top)
        return float(s[base_top] - others.max()) if len(others) else None

    out, stable, total = [], 0, 0
    for j in range(len(w)):
        changes = []
        for f in factors:
            w2 = w.copy()
            w2[j] *= f
            s = topsis(X, w2, benefit)
            top = int(np.argmax(s))
            total += 1
            stable += top == base_top
            changes.append({"factor": f, "top": top, "lead": lead(s)})
        out.append({"criterion": j, "runs": changes})
    return {"base_top": base_top, "base_lead": lead(base), "stability": stable / total, "criteria": out}
