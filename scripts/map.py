# Two-point linear fit of the image's lon/lat -> percent mapping.
# Anchors read off the artwork: Vietnam's north tip and the Ca Mau point for
# latitude; the far west of the northern block and the easternmost mainland
# coast for longitude.
LAT_A, Y_A = 23.39, 2.5     # Lung Cu
LAT_B, Y_B = 8.56, 95.0     # Mui Ca Mau
LON_A, X_A = 102.15, 22.0   # Apa Chai
LON_B, X_B = 109.46, 78.0   # Mui Doi

def px(lon, lat):
    x = X_A + (lon - LON_A) * (X_B - X_A) / (LON_B - LON_A)
    y = Y_A + (LAT_A - lat) * (Y_B - Y_A) / (LAT_A - LAT_B)
    return round(x, 1), round(y, 1)

for n, lo, la in [("hcmc",106.70,10.78),("sapa",103.84,22.34),
                  ("ninh",105.97,20.25),("hanoi",105.85,21.03),
                  ("halong",107.07,20.91)]:
    print('%-7s x=%.1f%% y=%.1f%%' % (n, *px(lo, la)))
