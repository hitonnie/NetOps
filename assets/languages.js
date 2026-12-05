(() => {
  const messages = {
    "The website stores only your language preference in your browser.": ["Le site enregistre uniquement votre préférence de langue dans votre navigateur.", "网站只在浏览器中保存你的语言偏好。", "El sitio solo guarda tu preferencia de idioma en el navegador.", "Il sito memorizza nel browser solo la tua preferenza di lingua.", "サイトはブラウザーに言語設定のみを保存します。", "Сайт сохраняет в браузере только выбранный язык.", "O sítio guarda no navegador apenas a tua preferência de idioma."],
    "Language":["Langue","语言","Idioma","Lingua","言語","Язык","Idioma"],
    "Office Network Engineer":["Ingénieur réseau de bureau","办公室网络工程师","Ingeniero de redes de oficina","Tecnico di rete aziendale","オフィスのネットワークエンジニア","Инженер офисной сети","Engenheiro de redes de escritório"],
    "Close":["Fermer","关闭","Cerrar","Chiudi","閉じる","Закрыть","Fechar"],
    "Run the network of a busy software company. Investigate outages, repair devices, and get the office back online.":["Gérez le réseau d’une entreprise de logiciels. Enquêtez sur les pannes, réparez les appareils et rétablissez la connexion du bureau.","管理一家繁忙软件公司的网络。调查故障、修复设备，让办公室恢复联网。","Gestiona la red de una empresa de software. Investiga averías, repara dispositivos y vuelve a conectar la oficina.","Gestisci la rete di un’azienda di software. Indaga sui guasti, ripara i dispositivi e riporta l’ufficio online.","ソフトウェア企業のネットワークを管理します。障害を調査し、機器を修理してオフィスの接続を復旧しましょう。","Управляйте сетью софтверной компании. Расследуйте сбои, ремонтируйте устройства и восстанавливайте связь в офисе.","Gira a rede de uma empresa de software. Investigue falhas, repare dispositivos e volte a ligar o escritório."],
    "Skip to content":["Aller au contenu","跳转到内容","Saltar al contenido","Vai al contenuto","コンテンツへ移動","Перейти к содержанию","Ir para o conteúdo"],
    "About":["À propos","关于","Acerca de","Informazioni","概要","Об игре","Sobre"],
    "Screenshots":["Captures d’écran","游戏截图","Capturas","Screenshot","スクリーンショット","Скриншоты","Imagens"],
    "FAQ":["Questions fréquentes","常见问题","Preguntas frecuentes","Domande frequenti","よくある質問","Частые вопросы","Perguntas frequentes"],
    "Download":["Télécharger","下载","Descargar","Scarica","ダウンロード","Скачать","Descarregar"],
    "Privacy":["Confidentialité","隐私","Privacidad","Privacy","プライバシー","Конфиденциальность","Privacidade"],
    "Network troubleshooting sim":["Simulation de dépannage réseau","网络故障排查模拟器","Simulador de resolución de fallos de red","Simulatore di diagnostica di rete","ネットワーク障害対応シミュレーター","Симулятор устранения сетевых сбоев","Simulador de resolução de falhas de rede"],
    "Get Packet Patrol":["Obtenir Packet Patrol","获取 Packet Patrol","Consigue Packet Patrol","Ottieni Packet Patrol","Packet Patrol を入手","Скачать Packet Patrol","Obter Packet Patrol"],
    "Play in browser":["Jouer dans le navigateur","在浏览器中游玩","Jugar en el navegador","Gioca nel browser","ブラウザーでプレイ","Играть в браузере","Jogar no navegador"],
    "Free to play":["Jeu gratuit","免费游玩","Juego gratuito","Gioco gratuito","無料でプレイ","Бесплатная игра","Jogar grátis"],
    "Desktop browser":["Navigateur sur ordinateur","桌面浏览器","Navegador de escritorio","Browser per computer","PCブラウザー","Браузер на ПК","Navegador de computador"],
    "Browser incidents":["Incidents dans le navigateur","浏览器版事件","Incidentes en el navegador","Incidenti nel browser","ブラウザー版の障害","Инциденты в браузере","Incidentes no navegador"],
    "Up to 10 per session":["Jusqu’à 10 par session","每次会话最多 10 个","Hasta 10 por sesión","Fino a 10 per sessione","1セッション最大10件","До 10 за сессию","Até 10 por sessão"],
    "Device consoles":["Consoles des appareils","设备控制台","Consolas de dispositivos","Console dei dispositivi","機器のコンソール","Консоли устройств","Consolas de dispositivos"],
    "Controls":["Commandes","操作方式","Controles","Comandi","操作","Управление","Controlos"],
    "Mouse and keyboard":["Souris et clavier","鼠标和键盘","Ratón y teclado","Mouse e tastiera","マウスとキーボード","Мышь и клавиатура","Rato e teclado"],
    "About the game":["À propos du jeu","关于游戏","Acerca del juego","Informazioni sul gioco","ゲームについて","Об игре","Sobre o jogo"],
    "From ticket to fix":["Du ticket à la résolution","从工单到修复","Del aviso a la solución","Dal ticket alla soluzione","チケットから復旧まで","От заявки до решения","Do pedido à resolução"],
    "Employees at BrightLoop Software depend on your network. Keep their work moving while you manage an equipment budget, work through reports, and earn your next rank.":["Le personnel de BrightLoop Software dépend de votre réseau. Gérez le budget du matériel, traitez les signalements et progressez en grade.","BrightLoop Software 的员工依赖你的网络。管理设备预算、处理故障报告并提升职级。","El personal de BrightLoop Software depende de tu red. Gestiona el presupuesto, atiende los avisos y asciende de rango.","I dipendenti di BrightLoop Software contano sulla tua rete. Gestisci il budget, esamina le segnalazioni e avanza di grado.","BrightLoop Software の社員はあなたのネットワークを頼りにしています。機器予算を管理し、報告に対応して昇進を目指しましょう。","Сотрудники BrightLoop Software зависят от вашей сети. Управляйте бюджетом, разбирайте заявки и повышайте свой ранг.","Os colaboradores da BrightLoop Software dependem da tua rede. Gere o orçamento, analisa os pedidos e sobe de nível."],
    "Created by":["Créé par","创作者","Creado por","Creato da","制作者","Автор","Criado por"],
    "Investigate":["Enquêter","调查","Investigar","Indaga","調査","Расследуйте","Investigar"],
    "Open a report, check who lost access, and inspect the affected devices.":["Ouvrez un signalement, identifiez les utilisateurs touchés et inspectez les appareils.","打开报告，确认谁失去访问权限，并检查受影响的设备。","Abre un aviso, comprueba quién perdió el acceso e inspecciona los dispositivos afectados.","Apri una segnalazione, verifica chi ha perso l’accesso e ispeziona i dispositivi coinvolti.","報告を開き、アクセスを失った利用者と影響を受けた機器を確認します。","Откройте заявку, выясните, кто потерял доступ, и проверьте затронутые устройства.","Abre um pedido, verifica quem perdeu o acesso e inspeciona os dispositivos afetados."],
    "Repair":["Réparer","修复","Reparar","Ripara","修復","Устраните сбой","Reparar"],
    "Trace cables, review VLANs, or adjust services such as DHCP and DNS.":["Suivez les câbles, vérifiez les VLAN ou ajustez les services DHCP et DNS.","追踪网线，检查 VLAN，或调整 DHCP 和 DNS 等服务。","Sigue los cables, revisa las VLAN o ajusta servicios como DHCP y DNS.","Segui i cavi, controlla le VLAN o regola servizi come DHCP e DNS.","ケーブルをたどり、VLANやDHCP、DNSなどの設定を確認・修正します。","Проследите кабели, проверьте VLAN или настройте службы DHCP и DNS.","Segue os cabos, revê as VLAN ou ajusta serviços como DHCP e DNS."],
    "Verify":["Vérifier","验证","Verificar","Verifica","確認","Проверьте","Verificar"],
    "Run the incident checks to confirm connectivity before closing the ticket.":["Lancez les tests de l’incident pour confirmer la connexion avant de clôturer le ticket.","关闭工单前，运行事件检查以确认连接已恢复。","Ejecuta las comprobaciones para confirmar la conexión antes de cerrar el ticket.","Esegui i controlli per confermare la connettività prima di chiudere il ticket.","チケットを閉じる前に、確認テストで接続の復旧を確かめます。","Проверьте подключение перед закрытием заявки.","Executa os testes para confirmar a ligação antes de fechar o pedido."],
    "Inside Packet Patrol":["Dans Packet Patrol","探索 Packet Patrol","Dentro de Packet Patrol","Dentro Packet Patrol","Packet Patrol のプレイ画面","Кадры из Packet Patrol","Dentro de Packet Patrol"],
    "Enlarge":["Agrandir","放大","Ampliar","Ingrandisci","拡大","Увеличить","Ampliar"],
    "Wired connections":["Connexions filaires","有线连接","Conexiones por cable","Connessioni cablate","有線接続","Проводные подключения","Ligações por cabo"],
    "Wi-Fi coverage":["Couverture Wi-Fi","Wi-Fi 覆盖范围","Cobertura Wi-Fi","Copertura Wi-Fi","Wi-Fi カバレッジ","Покрытие Wi-Fi","Cobertura Wi-Fi"],
    "Windows CLI":["Terminal Windows","Windows 命令行","Terminal de Windows","Terminale Windows","Windows コマンドライン","Командная строка Windows","Terminal do Windows"],
    "Switch CLI":["Console du switch","交换机命令行","Consola del switch","Console dello switch","スイッチのCLI","Консоль коммутатора","Consola do switch"],
    "Follow copper and fibre links with the core switch selected.":["Suivez les liaisons cuivre et fibre depuis le commutateur central.","选中核心交换机，查看铜缆和光纤链路。","Sigue los enlaces de cobre y fibra desde el switch central.","Segui i collegamenti in rame e fibra dallo switch centrale.","コアスイッチを選択し、銅線と光ファイバーの経路をたどります。","Проследите медные и оптоволоконные линии ядра сети.","Segue as ligações de cobre e fibra a partir do switch central."],
    "Compare signal ranges and channels across the office.":["Comparez la portée et les canaux Wi-Fi dans le bureau.","比较办公室各区域的信号覆盖与信道。","Compara el alcance y los canales Wi-Fi en la oficina.","Confronta la copertura e i canali Wi-Fi in ufficio.","オフィス内の電波範囲とチャンネルを比較します。","Сравните зоны покрытия и каналы Wi-Fi в офисе.","Compara o alcance e os canais Wi-Fi no escritório."],
    "Run ipconfig /all on NOC-PC to check its IP address, subnet mask, and default gateway.":["Exécutez ipconfig /all sur NOC-PC pour vérifier l’adresse IP, le masque et la passerelle.","在 NOC-PC 上运行 ipconfig /all，检查 IP 地址、子网掩码和默认网关。","Ejecuta ipconfig /all en NOC-PC para comprobar la IP, la máscara y la puerta de enlace.","Esegui ipconfig /all su NOC-PC per controllare IP, maschera e gateway.","NOC-PC で ipconfig /all を実行し、IPアドレス、サブネットマスク、ゲートウェイを確認します。","Выполните ipconfig /all на NOC-PC, чтобы проверить IP-адрес, маску и шлюз.","Executa ipconfig /all no NOC-PC para verificar o IP, a máscara e o gateway."],
    "Create VLAN 120, name it TRAINING, and assign an access port on SW-ENG.":["Créez le VLAN 120, nommez-le TRAINING et affectez un port d’accès sur SW-ENG.","创建 VLAN 120，命名为 TRAINING，并在 SW-ENG 上分配接入端口。","Crea la VLAN 120, llámala TRAINING y asigna un puerto de acceso en SW-ENG.","Crea la VLAN 120, chiamala TRAINING e assegna una porta di accesso su SW-ENG.","VLAN 120を作成して TRAINING と名付け、SW-ENG のアクセスポートを割り当てます。","Создайте VLAN 120 с именем TRAINING и назначьте порт доступа на SW-ENG.","Cria a VLAN 120, dá-lhe o nome TRAINING e atribui uma porta de acesso em SW-ENG."],
    "Install the game on Windows or open the browser edition on a computer with a mouse and keyboard.":["Installez le jeu sur Windows ou jouez dans le navigateur avec une souris et un clavier.","在 Windows 上安装游戏，或在带鼠标和键盘的电脑上打开浏览器版。","Instala el juego en Windows o abre la edición web en un ordenador con ratón y teclado.","Installa il gioco su Windows o apri la versione web su un computer con mouse e tastiera.","Windowsにインストールするか、マウスとキーボードのあるPCでブラウザー版を開きます。","Установите игру на Windows или откройте веб-версию на ПК с мышью и клавиатурой.","Instala o jogo no Windows ou abre a edição de navegador num computador com rato e teclado."],
    "View source on GitHub":["Voir le code sur GitHub","在 GitHub 上查看源代码","Ver el código en GitHub","Vedi il codice su GitHub","GitHub でソースを見る","Исходный код на GitHub","Ver o código no GitHub"],
    "Windows installer":["Programme d’installation Windows","Windows 安装程序","Instalador de Windows","Programma di installazione Windows","Windows インストーラー","Установщик Windows","Instalador para Windows"],
    "Download for Windows":["Télécharger pour Windows","下载 Windows 版","Descargar para Windows","Scarica per Windows","Windows 版をダウンロード","Скачать для Windows","Descarregar para Windows"],
    "Unsigned installer. If Windows blocks setup, use":["Installateur non signé. Si Windows bloque l’installation, utilisez","安装程序未签名。若 Windows 阻止安装，请使用","Instalador sin firma. Si Windows bloquea la instalación, usa","Installatore senza firma. Se Windows blocca l’installazione, usa","署名のないインストーラーです。Windowsでブロックされた場合の代替は","Установщик без подписи. Если Windows блокирует его, используйте","Instalador sem assinatura. Se o Windows bloquear a instalação, usa"],
    "the browser edition":["la version navigateur","浏览器版","la edición web","la versione web","ブラウザー版","версию для браузера","a edição de navegador"],
    "SHA-256 checksum":["Somme SHA-256","SHA-256 校验值","Suma SHA-256","Checksum SHA-256","SHA-256 チェックサム","Контрольная сумма SHA-256","Soma de verificação SHA-256"],
    "Support":["Assistance","支持","Ayuda","Assistenza","サポート","Поддержка","Apoio"],
    "Found a bug or want to suggest a feature?":["Vous avez trouvé un bug ou une idée à proposer ?","发现错误或想建议新功能？","¿Encontraste un error o tienes una sugerencia?","Hai trovato un errore o hai un suggerimento?","不具合報告や機能の提案がありますか？","Нашли ошибку или хотите предложить функцию?","Encontraste um erro ou tens uma sugestão?"],
    "Open a GitHub issue":["Ouvrir un ticket sur GitHub","在 GitHub 上提交问题","Abrir una incidencia en GitHub","Apri una segnalazione su GitHub","GitHub で Issue を作成","Создать заявку на GitHub","Abrir um pedido no GitHub"],
    "Do I need networking experience?":["Faut-il connaître les réseaux ?","需要网络经验吗？","¿Necesito experiencia en redes?","Serve esperienza con le reti?","ネットワークの経験は必要ですか？","Нужен ли опыт работы с сетями?","Preciso de experiência em redes?"],
    "Start with the guided tutorial. The in-game manual and incident hints help you learn the tools during your shift.":["Commencez par le tutoriel. Le manuel et les indices vous aident à apprendre les outils.","从引导教程开始。游戏内手册和事件提示会帮助你熟悉工具。","Empieza con el tutorial. El manual y las pistas te ayudan a aprender las herramientas.","Inizia dal tutorial. Il manuale e i suggerimenti ti aiutano a conoscere gli strumenti.","ガイド付きチュートリアルから始めます。マニュアルやヒントでツールの使い方を学べます。","Начните с обучения. Руководство и подсказки помогут освоить инструменты.","Começa pelo tutorial. O manual e as dicas ajudam-te a aprender as ferramentas."],
    "How do I practise a specific incident?":["Comment m’entraîner sur un incident précis ?","如何练习特定事件？","¿Cómo practico un incidente concreto?","Come mi esercito su un incidente specifico?","特定の障害を練習するには？","Как отработать конкретный инцидент?","Como pratico um incidente específico?"],
    "Choose Practice Incidents on the title screen to see the available options. The browser draws a new incident pool on each refresh.":["Choisissez Incidents d’entraînement à l’écran titre. Le navigateur renouvelle la sélection à chaque actualisation.","在标题界面选择“练习事件”查看可用选项。浏览器每次刷新都会重新抽取事件。","Elige Incidentes de práctica en la pantalla de inicio. El navegador vuelve a sortear los incidentes cada vez que recargas.","Scegli Incidenti di esercitazione nella schermata iniziale. Il browser sorteggia di nuovo gli incidenti ogni volta che ricarichi.","タイトル画面で「障害演習」を選びます。ブラウザーでは再読み込みするたびに候補が再抽選されます。","Выберите «Тренировочные инциденты» в главном меню. При обновлении браузер снова выбирает инциденты.","Seleciona Incidentes de prática no ecrã inicial. O navegador volta a sortear os incidentes ao recarregar."],
    "How do I start the Windows game?":["Comment démarrer le jeu sous Windows ?","如何启动 Windows 版游戏？","¿Cómo inicio el juego en Windows?","Come avvio il gioco su Windows?","Windows版はどう起動しますか？","Как запустить игру в Windows?","Como inicio o jogo no Windows?"],
    "Run the Windows installer, then open Packet Patrol from your desktop or the Start menu.":["Lancez l’installateur, puis ouvrez Packet Patrol depuis le bureau ou le menu Démarrer.","运行 Windows 安装程序，然后从桌面或开始菜单打开 Packet Patrol。","Ejecuta el instalador y abre Packet Patrol desde el escritorio o el menú Inicio.","Esegui l’installatore e apri Packet Patrol dal desktop o dal menu Start.","インストール後、デスクトップまたはスタートメニューから Packet Patrol を開きます。","Запустите установщик, затем откройте Packet Patrol с рабочего стола или из меню «Пуск».","Executa o instalador e abre o Packet Patrol no ambiente de trabalho ou no menu Iniciar."],
    "What devices does Packet Patrol support?":["Quels appareils sont compatibles ?","Packet Patrol 支持哪些设备？","¿Qué dispositivos admite Packet Patrol?","Quali dispositivi supporta Packet Patrol?","Packet Patrol の対応機器は？","Какие устройства поддерживает Packet Patrol?","Que dispositivos são compatíveis com o Packet Patrol?"],
    "The installer supports Windows PCs with an x64 processor. The browser edition requires a desktop or laptop with a mouse and keyboard.":["L’installateur est prévu pour les PC Windows x64. La version navigateur nécessite un ordinateur avec souris et clavier.","安装程序适用于 x64 Windows 电脑。浏览器版需要配有鼠标和键盘的台式电脑或笔记本。","El instalador es para equipos Windows x64. La edición web requiere un ordenador con ratón y teclado.","Il programma di installazione supporta PC Windows x64. La versione web richiede mouse e tastiera.","インストーラーはWindows x64向けです。ブラウザー版にはマウスとキーボードのあるPCが必要です。","Установщик рассчитан на Windows x64. Для веб-версии нужен компьютер с мышью и клавиатурой.","O instalador destina-se a computadores Windows x64. A edição web requer um computador com rato e teclado."],
    "Does the game save my progress?":["Le jeu sauvegarde-t-il ma progression ?","游戏会保存进度吗？","¿El juego guarda mi progreso?","Il gioco salva i progressi?","進行状況は保存されますか？","Сохраняется ли прогресс?","O jogo guarda o meu progresso?"],
    "Refreshing the browser edition starts a fresh session. The Windows edition stores autosaves in":["Actualiser le navigateur démarre une nouvelle session. La version Windows sauvegarde dans","刷新浏览器版会开启新会话。Windows 版自动保存到","Al recargar el navegador, se inicia otra sesión. La edición de Windows guarda las partidas en","Ricaricando il browser inizi una nuova sessione. La versione Windows salva in","ブラウザーの再読み込みで新規セッションになります。Windows 版の自動セーブ先は","При обновлении начинается новая сессия. Версия для Windows сохраняет игру в","Recarregar no navegador inicia outra sessão. A edição Windows grava em"],
    "Privacy policy":["Politique de confidentialité","隐私政策","Política de privacidad","Informativa sulla privacy","プライバシーポリシー","Политика конфиденциальности","Política de privacidade"],
    "Packet Patrol has no sign-up forms or analytics scripts. The Windows game stores save files on your device.":["Packet Patrol n’utilise ni inscription ni script d’analyse. La version Windows conserve les sauvegardes sur votre appareil.","Packet Patrol 没有注册表单或分析脚本。Windows 版将存档保存在你的设备上。","Packet Patrol no usa formularios de registro ni scripts de análisis. La edición Windows guarda las partidas en tu dispositivo.","Packet Patrol non usa moduli di registrazione o script di analisi. La versione Windows conserva i salvataggi sul tuo dispositivo.","Packet Patrol に登録フォームや解析スクリプトはありません。Windows版は端末にセーブします。","В Packet Patrol нет регистрации и скриптов аналитики. Сохранения Windows хранятся на вашем устройстве.","O Packet Patrol não usa formulários de registo nem scripts de análise. A edição Windows guarda as partidas no teu equipamento."],
    "processes requests when you visit the site.":["traite les requêtes lors de votre visite.","在你访问网站时处理请求。","procesa las solicitudes al visitar el sitio.","elabora le richieste quando visiti il sito.","はサイト訪問時のリクエストを処理します。","обрабатывает запросы при посещении сайта.","processa os pedidos quando visitas o sítio."],
    "GitHub handles requests when you download the installer, view the source, or report a bug. See the":["GitHub traite les requêtes quand vous téléchargez l’installateur, consultez le code ou signalez un bug. Voir la","下载安装程序、查看源码或报告错误时，GitHub 会处理请求。请参阅","GitHub procesa solicitudes al descargar el instalador, consultar el código o informar de un error. Consulta la","GitHub gestisce le richieste quando scarichi l’installatore, consulti il codice o segnali un errore. Vedi l’","インストーラーのダウンロード、ソースの閲覧、不具合報告のリクエストはGitHubが処理します。詳細は","GitHub обрабатывает запросы при скачивании установщика, просмотре кода и сообщении об ошибке. См.","O GitHub processa pedidos ao descarregar o instalador, ver o código ou comunicar um erro. Consulta a"],
    "GitHub privacy statement":["déclaration de confidentialité de GitHub","GitHub 隐私声明","declaración de privacidad de GitHub","informativa sulla privacy di GitHub","GitHub のプライバシー声明","заявление GitHub о конфиденциальности","declaração de privacidade do GitHub"],
    "Main navigation":["Navigation principale","主导航","Navegación principal","Navigazione principale","メインナビゲーション","Основная навигация","Navegação principal"],
    "Footer navigation":["Navigation de pied de page","页脚导航","Navegación del pie","Navigazione a piè di pagina","フッターナビゲーション","Навигация внизу страницы","Navegação de rodapé"],
    "Choose a gameplay screenshot":["Choisir une capture du jeu","选择游戏截图","Elige una captura del juego","Scegli uno screenshot del gioco","プレイ画面を選択","Выберите скриншот игры","Escolhe uma imagem do jogo"],
    "See Packet Patrol gameplay screenshots":["Voir les captures de Packet Patrol","查看 Packet Patrol 游戏截图","Ver capturas de Packet Patrol","Vedi gli screenshot di Packet Patrol","Packet Patrol のプレイ画面を見る","Посмотреть скриншоты Packet Patrol","Ver imagens do Packet Patrol"],
    "Packet Patrol home":["Accueil de Packet Patrol","Packet Patrol 首页","Inicio de Packet Patrol","Pagina iniziale di Packet Patrol","Packet Patrol ホーム","Главная страница Packet Patrol","Página inicial do Packet Patrol"]
  };
  const select = document.querySelector('#site-language');
  const picker = select.closest('label');
  const locales = Array.from(select.options, ({ value }) => value);
  const key = 'packet-patrol-language';
  const originalTitle = document.title;

  function supported(candidate) {
    return locales.find((locale) => locale.toLowerCase() === candidate?.toLowerCase() ||
      locale.split('-')[0] === candidate?.split('-')[0].toLowerCase());
  }

  let saved;
  try { saved = localStorage.getItem(key); } catch { /* private browsing or offline file */ }
  const requested = new URLSearchParams(location.search).get('lang');
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (Object.hasOwn(messages, node.nodeValue.trim())) textNodes.push([node, node.nodeValue]);
  }
  const attributes = [];
  for (const element of document.querySelectorAll('[aria-label], [data-title], [data-description]')) {
    for (const attr of ['aria-label', 'data-title', 'data-description']) {
      const value = element.getAttribute(attr);
      if (Object.hasOwn(messages, value)) attributes.push([element, attr, value]);
    }
  }
  const playLinks = [...document.querySelectorAll('a[href="./play/index.html"]')];
  function apply(language, updateUrl = false) {
    const index = locales.indexOf(language) - 1;
    const translate = (text) => messages[text]?.[index] ?? text;
    select.value = language;
    document.documentElement.lang = language;
    document.title = language === 'en' ? originalTitle : 'Packet Patrol: ' + translate('Office Network Engineer');
    for (const [node, original] of textNodes) {
      node.nodeValue = original.replace(original.trim(), translate(original.trim()));
    }
    for (const [element, attr, original] of attributes) element.setAttribute(attr, translate(original));
    for (const a of playLinks) a.href = './play/index.html?lang=' + encodeURIComponent(language);
    window.packetPatrolTranslate = translate;
    document.dispatchEvent(new Event('packet-patrol-language'));
    if (updateUrl) {
      try { localStorage.setItem(key, language); } catch { /* preference stays in memory */ }
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      try { history.replaceState(null, '', url); } catch { /* offline file */ }
    }
  }
  apply(supported(requested) ?? supported(saved) ?? supported(navigator.language) ?? 'en');
  select.addEventListener('change', () => apply(select.value, true));
  picker.hidden = false;
})();
