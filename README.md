# Racetrack_SpaceStack

[中山競馬場の芝コースを3Dで開く](https://yuuu-01.github.io/Racetrack_SpaceStack/)

[東京競馬場の芝コースを3Dで開く](https://yuuu-01.github.io/Racetrack_SpaceStack/tokyo/)

[京都競馬場の芝コースを3Dで開く](https://yuuu-01.github.io/Racetrack_SpaceStack/kyoto/)

画面上の「中山」「東京」「京都」「阪神」で競馬場を切り替えます。中山は内・外回りと10距離をA〜Cで、東京は左回り全周と9距離をA〜Dで確認できます。PCとスマートフォンで同じURLを利用できます。

## 阪神の急坂と内外回り

[阪神競馬場を開く](https://yuuu-01.github.io/Racetrack_SpaceStack/hanshin/)と、内回り2,200 mの直線から始まります。A・B各11経路に対応し、1,400 mは内外を選択、[3,200 m](https://yuuu-01.github.io/Racetrack_SpaceStack/hanshin/?rail=A&distance=3200&loop=outer&left=1689)は外から内へ移ります。[阪神のQRコード](./tracks/hanshin/qr.png)も利用できます。

[JRAの公表寸法](https://www.jra.go.jp/facilities/race/hanshin/course/)と[使用コース](https://www.jra.go.jp/keiba/baba/overview/2026_5_hanshin.html)を参照。[兵庫県](https://web.pref.hyogo.lg.jp/kk26/3dgeo.html)の1 m数値地形・数値表層モデル（[産総研シームレス標高タイル](https://tiles.gsj.jp/tiles/elev2/index.html)、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）を加工し、[国土地理院の空中写真と標高タイル](https://maps.gsi.go.jp/development/ichiran.html)と照合。改修後の標高、柵の位置や各地点の曲率は推定です。

## 京都の淀の坂を比べる

[外回り2,400 mの坂](https://yuuu-01.github.io/Racetrack_SpaceStack/kyoto/?rail=A&distance=2400&loop=outer&left=828&span=1180-828)を開き、「内外の坂・3〜4角」を押すと、高さ・勾配・曲率を残り距離で比較できます。内5経路、外8経路をA〜Dで選べます。[京都のQRコード](./tracks/kyoto/qr.png)は初期表示を開きます。

[JRAの京都コース紹介](https://www.jra.go.jp/facilities/race/kyoto/course/index.html)と[馬場概要](https://www.jra.go.jp/keiba/baba/overview/2024_1-2_kyoto.html)に基づき、[国土地理院の全国最新写真と標高タイル](https://maps.gsi.go.jp/development/ichiran.html)を加工しました。写真は2020年撮影です。[外4角の参考推定](https://yuuu-01.github.io/Racetrack_SpaceStack/kyoto/?rail=A&distance=2400&loop=outer&left=450&chart=curve)は、前後50 mで換算した半径と、計算条件による幅を表示します。外2,400 mの引込線は「内柵なし」とし、合流後70 m未満も計算範囲にこの区間を含むため半径を表示しません。内1,100 m・外2,000 mの発走位置は公表距離からの逆算です。

## 東京の二つの上り坂を比べる

[芝2,400 mの直線坂](https://yuuu-01.github.io/Racetrack_SpaceStack/tokyo/?rail=A&distance=2400&left=380&chart=grade&span=460-300)を開き、「向正面」「直線坂」を順に押すと、選択区間の距離や上り幅を比べられます。[東京のQRコード](./tracks/tokyo/qr.png)は東京の初期画面を開きます。

## 東京の2コーナーを見る

[2角の曲率を表示](https://yuuu-01.github.io/Racetrack_SpaceStack/tokyo/?rail=A&distance=2400&left=1603.1&chart=curve&view=top)。主周路と引き込み線を分けて評価しています。[2,000 mのポケット](https://yuuu-01.github.io/Racetrack_SpaceStack/tokyo/?rail=A&distance=2000&left=1800&chart=curve)では、経路9案と前後30・50・70 mの試算がそろう曲線中央を「経路参考」で示します。直線は推定した経路の形で、内柵の有無を示しません。

## 中山の最後の急坂を見る

1. [芝2,500 mの急坂を開く](https://yuuu-01.github.io/Racetrack_SpaceStack/?rail=A&distance=2500&left=125&chart=grade&follow=1&span=180-70)か、画面の「区間」で「急坂」を選びます。
2. グラフを横になぞると、選択地点が立体模型の上を動きます。1本指で回転、2本指で移動と拡大・縮小ができます。
3. 「共有」で選択地点のURLをコピーできます。[QRコード](./assets/qr.png)は初期画面を開きます。

## 数値の扱い

決勝線を固定し、内柵の1 m外側を基準に発走候補を逆算しています。高低断面はゴール基準の相対高で、初期表示の高さは10倍です。柵や発走位置、途中の標高や曲率は推定です。各馬の走行距離やラップを表すものではありません。

中山の模式図は、[JRAのコース紹介](https://www.jra.go.jp/facilities/race/nakayama/course/index.html)と[馬場概要](https://www.jra.go.jp/keiba/baba/overview/2026_4_nakayama.html)の数値を参照し、[国土地理院](https://maps.gsi.go.jp/#17/35.725/139.962/)の空中写真を加工して作成しました。標高タイル DEM5A は照合に使用しました。走路以外の施設は目印です。測量には使用できません。

東京は[JRAのコース紹介](https://www.jra.go.jp/facilities/race/tokyo/course/index.html)と[馬場概要](https://www.jra.go.jp/keiba/baba/overview/2026_2-3_tokyo.html)に基づき、[国土地理院](https://maps.gsi.go.jp/#17/35.665/139.485/)の空中写真（2008・2019年）と標高タイル DEM5A を加工しました。東京都デジタルサービス局「[東京都デジタルツイン 多摩地域点群データ](https://www.geospatial.jp/ckan/dataset/tokyopc-tama-2023)」の点群とオルソ画像を加工しています（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)）。観測した柵は周長に基づきC相当と仮定しています。主周路の高低差は2.7 m。引き込み線の形や高さ、向正面の坂の範囲は推定です。詳細は各ページの「使い方と精度」に記載しています。

## ファイル構成

GitHub Pagesで公開する静的サイトです。サーバー側の処理やAPIキーは不要です。

- `index.html`、`tokyo/index.html`、`kyoto/index.html` と `hanshin/index.html` に画面、使い方、出典を収録しています。
- `assets/` には共通の操作・表示処理、スタイル、配布用画像、[Three.jsとそのライセンス](./assets/LICENSE-three.txt)を配置しています。
- `tracks/nakayama/`、`tracks/tokyo/`、`tracks/kyoto/` と `tracks/hanshin/` にはコース固有の設定、測定線と距離のデータ、3Dモデルがあります。`scene.bin` は `scene.glb` のgzip圧縮版です。通常の読み込みでは片方のみを取得します。

別の競馬場を追加する場合は、競馬場ごとに `tracks/` の下でデータと設定を分け、測定線・決勝線・経路・表示範囲・出典・精度を検証してから公開します。
