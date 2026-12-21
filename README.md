# Racetrack_SpaceStack

[中山競馬場の芝コースを3Dで開く](https://yuuu-01.github.io/Racetrack_SpaceStack/)

中山の内・外回りと10の発走距離を、A・B・Cコースで比べられます。PCとスマートフォンで同じURLを利用できます。

## 最後の急坂を見る

1. [芝2,500 mの急坂を開く](https://yuuu-01.github.io/Racetrack_SpaceStack/?rail=A&distance=2500&left=125&chart=grade&follow=1&span=180-70)か、画面の「区間」で「急坂」を選びます。
2. グラフを横になぞると、選択地点が立体模型の上を動きます。1本指で回転、2本指で移動と拡大・縮小ができます。
3. 「共有」で選択地点のURLをコピーできます。[QRコード](./assets/qr.png)は初期画面を開きます。

## 数値の扱い

決勝線を固定し、内柵の1 m外側を基準に発走候補を逆算しています。高低断面はゴール基準の相対高で、初期表示の高さは10倍です。柵や発走位置、途中の標高や曲率は推定です。各馬の走行距離やラップを表すものではありません。

この非公式の模式図は、[JRAのコース紹介](https://www.jra.go.jp/facilities/race/nakayama/course/index.html)と[馬場概要](https://www.jra.go.jp/keiba/baba/overview/2026_4_nakayama.html)の数値を参照し、[国土地理院](https://maps.gsi.go.jp/#17/35.725/139.962/)の空中写真を加工して作成しました。標高タイル DEM5A は照合に使用しました。走路以外の施設は目印です。測量には使用できません。

## ファイル構成

GitHub Pagesで公開する静的サイトです。サーバー側の処理やAPIキーは不要です。

- `index.html` に画面、使い方、出典を収録しています。
- `assets/` には共通の操作・表示処理、スタイル、配布用画像、[Three.jsとそのライセンス](./assets/LICENSE-three.txt)を配置しています。
- `tracks/nakayama/` にはコース固有の設定、測定線と距離のデータ、3Dモデルがあります。`scene.bin` は `scene.glb` のgzip圧縮版です。通常の読み込みでは片方のみを取得します。

別の競馬場を追加する場合は、競馬場ごとに `tracks/` の下でデータと設定を分け、測定線・決勝線・経路・表示範囲・出典・精度を検証してから公開します。
