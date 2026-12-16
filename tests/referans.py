"""Uydurma verilerle SciPy ve statsmodels'tan bağımsız doğru cevaplar üretir. Çıktı: referans.json"""
import json, pathlib, warnings
import numpy as np, pandas as pd
import statsmodels.api as sm
from scipy import stats as st
warnings.filterwarnings("ignore")
r = np.random.default_rng(2026); V = []
def ekle(tur, girdi, **cikti): V.append(dict(tur=tur, girdi=girdi, cikti={k: float(x) for k, x in cikti.items()}))
def grup(n, i):
    k = i % 4
    a = [r.normal(10, 3, n).round(2), r.integers(0, 4, n), r.exponential(8, n).round(0), r.integers(1, 64, n)][k]
    return (a + r.choice([0, 0, 1, 3])).astype(float)
for i in range(100):
    a, b = grup(int(r.integers(3, 90)), i), grup(int(r.integers(3, 90)), i)
    if np.ptp(np.r_[a, b]) == 0: continue
    ekle("mwu", [a.tolist(), b.tolist()], p=st.mannwhitneyu(a, b, method="asymptotic").pvalue)
    if np.ptp(a) and np.ptp(b): t = st.ttest_ind(a, b, equal_var=False); ekle("welch", [a.tolist(), b.tolist()], stat=t.statistic, p=t.pvalue)
for i in range(80):
    g = [grup(int(r.integers(4, 60)), i) for _ in range(int(r.integers(3, 6)))]
    k = st.kruskal(*g); ekle("kw", [x.tolist() for x in g], stat=k.statistic, p=k.pvalue)
    f = st.f_oneway(*g); ekle("anova", [x.tolist() for x in g], stat=f.statistic, p=f.pvalue)
for i in range(80):
    x = grup(int(r.integers(4, 31)), i)
    if np.ptp(x): s = st.shapiro(x); ekle("sw", x.tolist(), W=s.statistic, p=s.pvalue)
for i in range(80):
    O = r.integers(8, 60, (int(r.integers(2, 5)), int(r.integers(2, 4)))); c = st.chi2_contingency(O, correction=False)
    if (c.expected_freq < 5).mean() <= .2 and c.expected_freq.min() >= 1: ekle("chi", O.tolist(), stat=c.statistic, p=c.pvalue)
for i in range(60):
    O = r.integers(0, 9, (2, 2))
    if O.sum(0).min() and O.sum(1).min(): ekle("fisher", O.tolist(), p=st.fisher_exact(O)[1])
for i in range(40):
    n = int(r.integers(80, 300)); x1 = r.normal(0, 1, n).round(3); x2 = r.integers(0, 2, n).astype(float)
    y = (r.random(n) < 1 / (1 + np.exp(-(-.3 + .7 * x1 + .5 * x2)))).astype(int)
    m = sm.Logit(y, sm.add_constant(np.c_[x1, x2])).fit(disp=0)
    ekle("logit", dict(x1=x1.tolist(), x2=x2.tolist(), y=y.tolist()), b1=m.params[1], b2=m.params[2], s1=m.bse[1], s2=m.bse[2], p1=m.pvalues[1], dev=-2 * m.llf, X2=m.llr)
for i in range(60):
    n = int(r.integers(5, 200)); x = grup(n, 1 + i % 3); y = (x * r.choice([-.5, 0, .6]) + r.normal(0, 4, n)).round(0)
    if np.ptp(x) and np.ptp(y): s = st.spearmanr(x, y); ekle("spearman", [x.tolist(), y.tolist()], r=s.statistic, p=s.pvalue)
for i in range(40):
    x = grup(int(r.integers(2, 100)), i); ekle("ozet", x.tolist(), ort=x.mean(), ss=x.std(ddof=1), q1=np.percentile(x, 25), med=np.median(x), q3=np.percentile(x, 75))
pathlib.Path(__file__).with_name("referans.json").write_text(json.dumps(V)); print(len(V), "durum yazıldı", pd.Series([v["tur"] for v in V]).value_counts().to_dict())
