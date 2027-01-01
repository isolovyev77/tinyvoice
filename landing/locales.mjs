export const languages = {
  en: ['English', 'GB'],
  ru: ['Русский', 'RU'],
  zh: ['中文', 'CN'],
  hi: ['हिन्दी', 'IN'],
  es: ['Español', 'ES'],
  ar: ['العربية', 'SA'],
  fr: ['Français', 'FR'],
  bn: ['বাংলা', 'BD'],
  pt: ['Português', 'PT'],
  id: ['Bahasa Indonesia', 'ID'],
  ur: ['اردو', 'PK'],
}
const fields = [
  'features languages faq download language guide close version',
  'title accent lead downloadFor choose free',
  'listening thinking ready system pause play copy copied history settings',
  'line1 line2 line3',
  'offline multilingual opensource',
  'featuresTitle keyTitle keyText barTitle barText pasteTitle pasteText fileTitle fileText',
  'statsTitle statsText sampleWeek timeSaved words wpm dictations',
  'languagesTitle languageText variants packs search bundled noResult',
  'faqTitle q1 a1 q2 a2 q3 a3 q4 a4 q5 a5',
  'bottom source author support credit menu stars top supportNav supportText copyAddress qr product project releases',
]
  .join(' ')
  .split(' ')

export const translations = {}
const portable = {
  en: 'Portable · Download a language on first launch',
  ru: 'Без установки · Язык скачивается отдельно',
  es: 'Portátil · Descarga un idioma al abrir la app',
  fr: 'Portable · Langue à télécharger au premier lancement',
  pt: 'Portátil · Baixe um idioma ao abrir o app',
  id: 'Portabel · Unduh bahasa saat pertama dibuka',
  zh: '免安装 · 首次启动时下载语言包',
  ar: 'نسخة محمولة · نزّل اللغة عند أول تشغيل',
  hi: 'पोर्टेबल · पहली बार खोलते समय भाषा डाउनलोड करें',
  bn: 'পোর্টেবল · প্রথমবার খুলে ভাষা ডাউনলোড করুন',
  ur: 'پورٹیبل · پہلی بار کھولنے پر زبان ڈاؤن لوڈ کریں',
}
const downloadForms = {
  en: { one: 'download', other: 'downloads' },
  ru: { one: 'скачивание', few: 'скачивания', other: 'скачиваний' },
  es: { one: 'descarga', other: 'descargas' },
  fr: { one: 'téléchargement', other: 'téléchargements' },
  pt: { one: 'download', other: 'downloads' },
  ar: { few: 'تنزيلات', other: 'تنزيل' },
  id: { other: 'unduhan' },
  zh: { other: '次下载' },
  hi: { other: 'डाउनलोड' },
  bn: { other: 'ডাউনলোড' },
  ur: { other: 'ڈاؤن لوڈز' },
}
export function downloadLabel(locale, count) {
  const forms = downloadForms[locale]
  const plural = count < 1000 ? new Intl.PluralRules(locale).select(count) : 'other'
  return forms[plural] || forms.other
}

const downloads = {
  en: 'Total downloads of all GitHub release files',
  ru: 'Всего скачиваний файлов из всех релизов GitHub',
  zh: 'GitHub 所有发布文件的总下载次数',
  hi: 'GitHub पर सभी रिलीज़ फ़ाइलों के कुल डाउनलोड',
  es: 'Descargas totales de los archivos de todas las versiones de GitHub',
  ar: 'إجمالي تنزيلات ملفات جميع الإصدارات على GitHub',
  fr: 'Total des téléchargements des fichiers de toutes les versions sur GitHub',
  bn: 'GitHub-এর সব রিলিজ ফাইলের মোট ডাউনলোড',
  pt: 'Total de downloads dos arquivos de todas as versões no GitHub',
  id: 'Total unduhan berkas dari semua rilis di GitHub',
  ur: 'GitHub پر تمام ریلیز فائلوں کے کل ڈاؤن لوڈز',
}
export function featureList(t) {
  return [t.offline, t.keyTitle, t.barTitle, t.pasteTitle, t.fileTitle, t.statsTitle]
}

function add(locale, lines) {
  const values = lines.trim().split(/\s*\|\s*|\n/)
  if (values.length !== fields.length || values.some((value) => !value))
    throw new Error(locale + ': ' + values.length + '/' + fields.length)
  translations[locale] = Object.fromEntries(fields.map((key, i) => [key, values[i]]))
  translations[locale].downloads = downloads[locale]
  translations[locale].portable = portable[locale]
}

add(
  'ru',
  `
Возможности|Языки|Вопросы|Скачать|Язык сайта|Руководство|Закрыть|Версия
Голосовой ввод|в любом окне|Нажмите горячую клавишу и говорите. TinyVoice вставит текст на место курсора.|Скачать для|Выбрать систему|Бесплатно
Слушаю…|Распознаю…|Можно диктовать|Системный|Пауза|Запустить демо|Скопировать|Скопировано|История|Настройки
Встретимся в пять в кофейне у парка.|Отправлю макеты сегодня после обеда.|Купить кофе, молоко и свежий хлеб.
Работает офлайн|76 вариантов диктовки|Открытый код
Как устроена диктовка|Своя горячая клавиша|Назначьте клавишу или сочетание. Нажмите один раз, чтобы начать, и ещё раз, чтобы закончить. Можно просто удерживать клавишу во время речи.|Панель диктовки|Перетащите панель в удобное место. В компактном режиме видна волна, в большом — ещё и текст.|Вставка у курсора|Диктуйте прямо в письмо, чат или заметку. Если смените окно, текст останется в буфере обмена.|Текст из аудиофайла|Откройте запись через меню TinyVoice. Готовый текст можно скопировать из истории.
Статистика диктовки|Следите за количеством слов и темпом речи. TinyVoice оценит, сколько времени вы сэкономили, с учётом вашей скорости печати.|Пример за неделю|Сэкономлено|Всего слов|Слов в минуту|Диктовки
Языки диктовки|В обычную версию входят русский, английский и украинский. В переносимой версии скачайте нужный язык при первом запуске. Язык интерфейса можно менять отдельно.|Языки и варианты письма|Пакеты речи|Найти язык|Встроено|Такого языка пока нет. Попробуйте другое название или код.
Частые вопросы|Нужна ли подписка?|TinyVoice бесплатен. Для диктовки не нужны аккаунт, подписка или ключ API.|Где хранятся записи?|TinyVoice распознаёт речь на вашем компьютере с помощью tinyasr. Аудио никуда не отправляется и не сохраняется. Последние 100 текстов доступны до выхода из приложения. Скопированный текст может остаться в буфере обмена.|Когда нужен интернет?|Для загрузки пакетов речи и проверки обновлений на GitHub. После установки нужного пакета можно диктовать без сети. Автообновления приложения и моделей отключаются отдельно.|Почему текст не вставляется?|На macOS разрешите TinyVoice универсальный доступ. Если начали запись кнопкой микрофона, сменили окно или работаете в Wayland, вставьте текст из буфера обмена вручную.|Какую сборку скачать?|Для Windows x64 выберите EXE для установки или ZIP для запуска без установки. Распакуйте ZIP и откройте TinyVoice.exe. Для Mac с чипом Apple нужен DMG, для Linux x64 подойдут AppImage, DEB или RPM. Система может показать предупреждение. Сборка для Mac не прошла нотаризацию Apple, а у сборок для Windows нет сертификата издателя.
Скачать TinyVoice|Исходный код|Разработчик|Поддержать проект|Анимация GRAM взята из Telegram и принадлежит её автору.|Меню|Звёзды на GitHub|Наверх|Поддержать|TinyVoice бесплатен. Если приложение экономит вам время, вы можете поддержать его разработку переводом в GRAM.|Скопировать адрес|QR-код|Приложение|Проект|Все релизы
`,
)

add(
  'en',
  `
Features|Languages|FAQ|Download|Site language|User guide|Close|Version
Voice typing|in any app|Press a shortcut and speak. TinyVoice puts your words right at the cursor.|Download for|Choose a platform|Free
Listening…|Transcribing…|Ready to dictate|System default|Pause|Play demo|Copy|Copied|History|Settings
Meet me at the café by the park at five.|I’ll send the designs over after lunch.|Pick up coffee, milk and fresh bread.
Works offline|76 dictation options|Open source
How dictation works|Your own shortcut|Choose one key or a combination. Tap to start and tap again to stop, or turn on Push to Talk to record only while holding the key.|Floating dictation bar|Drag the bar anywhere. Keep just the waveform in the small view or watch the words appear as you speak in the large view.|Paste at the cursor|Dictate into an email, a chat or a note. If you switch windows while speaking, the text stays on the clipboard for you to paste.|Transcribe a file|Choose the language and open a recording from the TinyVoice menu. Copy the transcript from your session history.
Dictation statistics|See how many words you dictated and how fast you spoke. Set your typing speed to estimate how much time you saved.|Sample week|Time saved|Total words|Words per minute|Dictations
Dictation languages|The standard edition includes English, Russian and Ukrainian. In the portable edition, download your preferred language on first launch. You can change the interface language separately.|Languages and scripts|Speech packs|Find a language|Included|No match. Try another name or a language code.
Frequently asked questions|Do I need a subscription?|TinyVoice is free. You can dictate without an account, subscription or API key.|Where do my recordings go?|tinyasr processes audio in memory on your computer. TinyVoice saves no recordings. Your last 100 transcripts are available until you quit. Copied text may stay on the clipboard.|When do I need the internet?|To download speech packs and check GitHub for updates. Once your pack is installed, dictation works offline. You can turn off automatic updates for the app and models separately.|Why didn’t my text appear?|On macOS, grant TinyVoice Accessibility access. Paste manually if you switched windows, started with the microphone button or use Wayland.|Which installer should I use?|On Windows x64, choose EXE to install TinyVoice or extract the portable ZIP and run TinyVoice.exe. For Apple silicon Macs, choose DMG. On Linux x64, use AppImage, DEB or RPM. Your system may show a warning because the Mac app has no Apple notarization and the Windows builds have no publisher certificate.
Download TinyVoice|Source code|Developed by|Support the project|The GRAM animation is from Telegram and belongs to its creator.|Menu|GitHub stars|Back to top|Support|TinyVoice is free. If it saves you time, you can support development with a GRAM donation.|Copy address|QR code|App|Project|All releases
`,
)

add(
  'es',
  `
Funciones|Idiomas|Preguntas|Descargar|Idioma del sitio|Guía de uso|Cerrar|Versión
Dicta en|cualquier app|Pulsa un atajo de teclado y empieza a hablar. TinyVoice escribe donde esté el cursor.|Descargar para|Elegir sistema|Gratis
Escuchando…|Transcribiendo…|Listo para dictar|Sistema|Pausar|Ver demo|Copiar|Copiado|Historial|Ajustes
Nos vemos a las cinco en el café del parque.|Te envío los diseños después de comer.|Comprar café, leche y pan.
Funciona sin conexión|76 opciones de dictado|Código abierto
Cómo dictar|Tu propio atajo|Elige una tecla o una combinación. Pulsa para empezar y otra vez para parar, o mantenla pulsada mientras hablas.|Barra de dictado|Arrastra la barra a donde quieras. La vista compacta muestra la onda de sonido y la grande también muestra el texto.|Pegar en el cursor|Dicta un correo, un mensaje o una nota. Si cambias de ventana, el texto se queda en el portapapeles.|Transcribir un archivo|Abre una grabación desde el menú de TinyVoice y copia la transcripción del historial.
Estadísticas de dictado|Consulta cuántas palabras dictaste y a qué ritmo. Indica tu velocidad al escribir para estimar cuánto tiempo ahorraste.|Semana de ejemplo|Tiempo ahorrado|Total de palabras|Palabras por minuto|Dictados
Idiomas de dictado|La versión estándar incluye inglés, ruso y ucraniano. En la portátil, descarga el idioma que prefieras al abrir la app por primera vez. Puedes cambiar el idioma de la interfaz por separado.|Idiomas y escrituras|Paquetes de voz|Buscar idioma|Incluido|Prueba con otro nombre o con el código del idioma.
Preguntas frecuentes|¿Necesito una suscripción?|TinyVoice es gratis. Puedes dictar sin cuenta, suscripción ni clave de API.|¿Dónde se guardan las grabaciones?|tinyasr procesa el audio en la memoria del equipo. TinyVoice no guarda grabaciones. Las últimas 100 transcripciones están disponibles hasta salir de la aplicación. El texto copiado puede quedar en el portapapeles.|¿Cuándo necesito internet?|Para descargar paquetes de voz y buscar actualizaciones en GitHub. Después puedes dictar sin conexión. Las actualizaciones de la aplicación y de los modelos se desactivan por separado.|¿Por qué no se ha pegado el texto?|En macOS, permite el acceso a Accesibilidad. Pega el texto manualmente si cambiaste de ventana, usaste el botón del micrófono o trabajas en Wayland.|¿Qué instalador elijo?|En Windows x64, elige EXE para instalar TinyVoice o extrae el ZIP portátil y abre TinyVoice.exe. Para Mac con chip de Apple, elige DMG. En Linux x64 puedes usar AppImage, DEB o RPM. Puede aparecer un aviso porque la versión para Mac no está notarizada y las versiones para Windows no tienen certificado de editor.
Descargar TinyVoice|Código fuente|Desarrollo por|Apoya el proyecto|La animación de GRAM procede de Telegram y pertenece a su autor.|Menú|Estrellas en GitHub|Volver arriba|Apoyar|TinyVoice es gratis. Si te ahorra tiempo, puedes apoyar el desarrollo con una donación en GRAM.|Copiar dirección|Código QR|Aplicación|Proyecto|Versiones
`,
)

add(
  'fr',
  `
Fonctions|Langues|FAQ|Télécharger|Langue du site|Guide|Fermer|Version
La dictée dans|chaque appli|Appuyez sur un raccourci et parlez. TinyVoice saisit le texte à la position du curseur.|Télécharger pour|Choisir le système|Gratuit
À l’écoute…|Transcription…|Prêt à dicter|Système|Pause|Voir la démo|Copier|Copié|Historique|Réglages
On se voit à cinq heures au café du parc.|Je vous envoie les dessins après le déjeuner.|Acheter du café, du lait et du pain.
Disponible hors ligne|76 options de dictée|Code ouvert
Comment dicter|Raccourci personnalisé|Choisissez une touche ou une combinaison. Appuyez pour démarrer puis pour arrêter, ou maintenez la touche enfoncée en parlant.|Barre de dictée|Placez la barre où vous voulez. Le mode compact affiche l’onde sonore. Le grand format affiche aussi le texte en direct.|Insertion au curseur|Dictez un e-mail, un message ou une note. Si vous changez de fenêtre, le texte reste dans le presse-papiers.|Transcrire un fichier|Ouvrez un enregistrement dans le menu de TinyVoice et copiez le texte depuis l’historique.
Statistiques de dictée|Consultez le nombre de mots dictés et votre débit de parole. Indiquez votre vitesse de frappe pour estimer le temps gagné.|Semaine type|Temps gagné|Total des mots|Mots par minute|Dictées
Langues de dictée|La version standard inclut l’anglais, le russe et l’ukrainien. Dans la version portable, téléchargez la langue de votre choix au premier lancement. La langue de l’interface se règle séparément.|Langues et écritures|Packs vocaux|Rechercher une langue|Inclus|Essayez un autre nom ou un code de langue.
Questions fréquentes|Faut-il un abonnement ?|TinyVoice est gratuit. Aucun compte, abonnement ou clé API n’est nécessaire.|Où sont stockés les enregistrements ?|tinyasr traite le son en mémoire sur votre ordinateur. Aucun enregistrement audio n’est conservé. Les 100 derniers textes restent disponibles jusqu’à la fermeture de l’application. Le texte copié peut rester dans le presse-papiers.|Quand faut-il une connexion ?|Pour télécharger les packs vocaux et vérifier les mises à jour sur GitHub. La dictée fonctionne ensuite hors ligne. Vous pouvez désactiver séparément les mises à jour de l’application et des modèles.|Pourquoi mon texte n’apparaît-il pas ?|Sur macOS, autorisez TinyVoice dans Accessibilité. Collez le texte manuellement si vous avez changé de fenêtre, utilisé le bouton du micro ou si vous utilisez Wayland.|Quel fichier télécharger ?|Sous Windows x64, choisissez le fichier EXE pour installer TinyVoice ou décompressez le ZIP portable et ouvrez TinyVoice.exe. Sur Mac avec puce Apple, choisissez le DMG. Sous Linux x64, utilisez AppImage, DEB ou RPM. Un avertissement peut apparaître car la version Mac n’est pas notariée et les versions Windows n’ont pas de certificat d’éditeur.
Télécharger TinyVoice|Code source|Développé par|Soutenir le projet|L’animation GRAM provient de Telegram et appartient à son auteur.|Menu|Étoiles sur GitHub|Haut de page|Soutenir|TinyVoice est gratuit. Si l’application vous fait gagner du temps, vous pouvez soutenir son développement avec un don en GRAM.|Copier l’adresse|Code QR|Application|Projet|Versions
`,
)

add(
  'pt',
  `
Recursos|Idiomas|Dúvidas|Baixar|Idioma do site|Guia de uso|Fechar|Versão
Dite em|qualquer app|Pressione um atalho e fale. O TinyVoice insere o texto onde está o cursor.|Baixar para|Escolher sistema|Grátis
Ouvindo…|Transcrevendo…|Pronto para ditar|Sistema|Pausar|Ver demonstração|Copiar|Copiado|Histórico|Ajustes
Vamos nos ver às cinco no café do parque.|Envio os desenhos depois do almoço.|Comprar café, leite e pão fresco.
Funciona offline|76 opções de ditado|Código aberto
Como ditar|Atalho personalizado|Escolha uma tecla ou combinação. Pressione uma vez para iniciar e outra para parar, ou segure a tecla enquanto fala.|Barra de ditado|Arraste a barra para onde quiser. A versão compacta mostra a onda sonora e a grande mostra também o texto em tempo real.|Colar no cursor|Dite um e-mail, uma mensagem ou uma nota. Se mudar de janela, o texto fica na área de transferência.|Transcrever um arquivo|Abra uma gravação pelo menu do TinyVoice e copie o texto do histórico.
Estatísticas de ditado|Veja quantas palavras você ditou e em que ritmo. Informe sua velocidade de digitação para estimar quanto tempo economizou.|Semana de exemplo|Tempo poupado|Total de palavras|Palavras por minuto|Ditados
Idiomas do ditado|A versão padrão inclui inglês, russo e ucraniano. Na versão portátil, baixe o idioma desejado ao abrir o app pela primeira vez. O idioma da interface pode ser escolhido separadamente.|Idiomas e escritas|Pacotes de voz|Buscar idioma|Incluído|Tente outro nome ou o código do idioma.
Perguntas frequentes|Preciso de assinatura?|O TinyVoice é grátis. Você pode ditar sem conta, assinatura ou chave de API.|Onde ficam as gravações?|O tinyasr processa o áudio na memória do computador. O TinyVoice não salva gravações. As últimas 100 transcrições ficam disponíveis até você sair do aplicativo. O texto copiado pode permanecer na área de transferência.|Quando preciso de internet?|Para baixar pacotes de voz e verificar atualizações no GitHub. Depois, o ditado funciona offline. As atualizações do aplicativo e dos modelos podem ser desativadas separadamente.|Por que o texto não foi inserido?|No macOS, permita o acesso ao TinyVoice em Acessibilidade. Cole manualmente se trocou de janela, iniciou pelo botão do microfone ou usa Wayland.|Qual instalador escolher?|No Windows x64, use o EXE para instalar o TinyVoice ou extraia o ZIP portátil e abra o TinyVoice.exe. Para Mac com chip da Apple, escolha o DMG. No Linux x64, use AppImage, DEB ou RPM. O sistema pode exibir um aviso porque a versão para Mac não foi notarizada e as versões para Windows não têm certificado do fornecedor.
Baixar TinyVoice|Código-fonte|Desenvolvido por|Apoie o projeto|A animação GRAM vem do Telegram e pertence ao seu autor.|Menu|Estrelas no GitHub|Voltar ao topo|Apoiar|O TinyVoice é grátis. Se ele poupa seu tempo, você pode apoiar o desenvolvimento com uma doação em GRAM.|Copiar endereço|Código QR|Aplicativo|Projeto|Versões
`,
)

add(
  'id',
  `
Fitur|Bahasa|Tanya jawab|Unduh|Bahasa situs|Panduan|Tutup|Versi
Dikte di|aplikasi apa pun|Tekan pintasan lalu bicara. TinyVoice mengetikkan ucapan Anda di posisi kursor.|Unduh untuk|Pilih sistem|Gratis
Mendengarkan…|Menyalin…|Siap mendikte|Sistem|Jeda|Putar demo|Salin|Disalin|Riwayat|Pengaturan
Kita bertemu jam lima di kafe dekat taman.|Desainnya saya kirim setelah makan siang.|Beli kopi, susu, dan roti.
Bisa digunakan luring|76 pilihan dikte|Sumber terbuka
Cara kerja dikte|Pintasan pilihan Anda|Pilih satu tombol atau kombinasi. Tekan sekali untuk mulai dan sekali lagi untuk berhenti, atau tahan selama berbicara.|Bilah dikte|Geser bilah ke posisi yang nyaman. Mode ringkas menampilkan gelombang suara dan mode besar juga menampilkan teks saat Anda berbicara.|Tempel di kursor|Diktekan surel, pesan, atau catatan. Jika Anda beralih jendela, teks tetap tersedia di papan klip.|Transkripsi berkas|Buka rekaman melalui menu TinyVoice dan salin transkripsinya dari riwayat.
Statistik dikte|Lihat jumlah kata yang Anda diktekan dan kecepatan bicara Anda. Masukkan kecepatan mengetik untuk memperkirakan waktu yang Anda hemat.|Contoh satu minggu|Waktu dihemat|Total kata|Kata per menit|Dikte
Bahasa dikte|Versi standar menyertakan bahasa Inggris, Rusia, dan Ukraina. Di versi portabel, unduh bahasa yang diinginkan saat pertama kali membuka aplikasi. Bahasa antarmuka bisa diatur terpisah.|Bahasa dan aksara|Paket suara|Cari bahasa|Tersedia|Coba nama atau kode bahasa lain.
Pertanyaan umum|Apakah perlu berlangganan?|TinyVoice gratis. Anda dapat mendikte tanpa akun, langganan, atau kunci API.|Di mana rekaman disimpan?|tinyasr memproses suara di memori komputer. TinyVoice tidak menyimpan rekaman. Hingga 100 transkripsi terakhir tersedia sampai Anda keluar dari aplikasi. Teks yang disalin bisa tetap ada di papan klip.|Kapan internet diperlukan?|Saat mengunduh paket suara dan memeriksa pembaruan di GitHub. Setelah itu dikte bisa digunakan luring. Pembaruan otomatis aplikasi dan model bisa dimatikan secara terpisah.|Mengapa teks tidak muncul?|Di macOS, izinkan akses Aksesibilitas untuk TinyVoice. Tempel secara manual jika Anda berpindah jendela, memulai dengan tombol mikrofon, atau menggunakan Wayland.|Pemasang mana yang harus diunduh?|Di Windows x64, pilih EXE untuk memasang TinyVoice atau ekstrak ZIP portabel dan jalankan TinyVoice.exe. Pilih DMG untuk Mac dengan cip Apple. Di Linux x64, gunakan AppImage, DEB, atau RPM. Peringatan mungkin muncul karena versi Mac belum dinotarisasi dan versi Windows belum memiliki sertifikat penerbit.
Unduh TinyVoice|Kode sumber|Dibuat oleh|Dukung proyek ini|Animasi GRAM berasal dari Telegram dan merupakan milik pembuatnya.|Menu|Bintang GitHub|Kembali ke atas|Dukung|TinyVoice gratis. Jika aplikasi ini menghemat waktu Anda, dukung pengembangannya dengan donasi GRAM.|Salin alamat|Kode QR|Aplikasi|Proyek|Semua rilis
`,
)

add(
  'zh',
  `
功能|语言|常见问题|下载|网站语言|使用指南|关闭|版本
在任何应用中|语音输入|按下快捷键，直接说话。TinyVoice 会在光标处输入你说的内容。|下载适用于|选择系统|免费
正在聆听…|正在转写…|可以开始听写|系统默认|暂停|播放演示|复制|已复制|历史记录|设置
五点在公园旁边的咖啡馆见。|午饭后我会把设计稿发给你。|买咖啡、牛奶和新鲜面包。
支持离线使用|76 种听写选项|开源
如何使用听写|自定义快捷键|选择单个按键或组合键。按一次开始，再按一次停止，也可以按住说话。|浮动听写栏|把听写栏拖到合适的位置。小尺寸只显示声波，大尺寸还会实时显示文字。|在光标处粘贴|直接口述邮件、聊天消息或笔记。如果中途切换窗口，文字会保留在剪贴板中。|转写音频文件|在 TinyVoice 菜单中打开录音，即可从历史记录中复制转写的文字。
听写统计|查看听写词数和语速。设置你的打字速度，估算用语音输入节省了多少时间。|一周示例|节省时间|总词数|每分钟词数|听写次数
听写语言|标准版内置英语、俄语和乌克兰语。免安装版首次启动时可下载所需的语言包。界面语言和听写语言可以分别设置。|语言和书写系统|语音包|搜索语言|已内置|未找到匹配项，请尝试其他名称或语言代码。
常见问题|需要订阅吗？|TinyVoice 可免费使用。无需注册、订阅或提供 API 密钥。|录音保存在哪里？|tinyasr 在电脑内存中处理语音。TinyVoice 不保存录音。退出应用前可查看最近的 100 条转写记录。复制的文字可能仍保留在剪贴板中。|什么时候需要联网？|下载语音包和在 GitHub 上检查更新时需要联网。语音包安装后即可离线听写。应用与模型的自动更新可分别关闭。|为什么没有插入文字？|请在 macOS 中授予 TinyVoice 辅助功能权限。如果切换了窗口、使用麦克风按钮启动听写或使用 Wayland，请手动粘贴文字。|应该下载哪个安装包？|在 Windows x64 上，可用 EXE 安装 TinyVoice，也可解压免安装版 ZIP 并运行 TinyVoice.exe。搭载 Apple 芯片的 Mac 请选择 DMG，Linux x64 可选择 AppImage、DEB 或 RPM。Mac 版本未经 Apple 公证，Windows 版本没有发布者证书，系统可能会显示警告。
下载 TinyVoice|源代码|开发者|支持本项目|GRAM 动画来自 Telegram，版权归原作者所有。|菜单|GitHub 星标数|返回顶部|支持|TinyVoice 免费开放。如果它为你节省了时间，欢迎使用 GRAM 捐助项目开发。|复制地址|二维码|应用|项目|全部版本
`,
)

add(
  'ar',
  `
المزايا|اللغات|الأسئلة|تنزيل|لغة الموقع|دليل الاستخدام|إغلاق|الإصدار
الإملاء الصوتي|في أي تطبيق|اضغط على الاختصار وتحدّث. يكتب TinyVoice كلماتك في موضع المؤشر.|تنزيل لنظام|اختر النظام|مجاني
أستمع…|جارٍ التفريغ…|جاهز للإملاء|النظام|إيقاف مؤقت|تشغيل العرض|نسخ|تم النسخ|السجل|الإعدادات
لنلتقِ في الخامسة في المقهى قرب الحديقة.|سأرسل التصاميم بعد الغداء.|شراء القهوة والحليب والخبز الطازج.
يعمل دون إنترنت|٧٦ خيارًا للإملاء|مفتوح المصدر
كيف يعمل الإملاء؟|اختصار من اختيارك|اختر مفتاحًا أو مجموعة مفاتيح. اضغط مرة للبدء ومرة للتوقف، أو استمر في الضغط أثناء الكلام.|شريط الإملاء|اسحب الشريط إلى المكان المناسب. يعرض الحجم الصغير الموجة الصوتية ويعرض الحجم الكبير النص أيضًا أثناء الحديث.|اللصق عند المؤشر|أملِ رسالة أو محادثة أو ملاحظة. إذا انتقلت إلى نافذة أخرى يبقى النص في الحافظة.|تفريغ ملف صوتي|افتح التسجيل من قائمة TinyVoice ثم انسخ النص من السجل.
إحصائيات الإملاء|اطّلع على عدد الكلمات التي أمليتها وسرعة كلامك. حدّد سرعة الكتابة على لوحة المفاتيح لتقدير الوقت الذي وفّرته.|مثال لأسبوع واحد|الوقت الموفّر|إجمالي الكلمات|كلمة في الدقيقة|الإملاءات
لغات الإملاء|تتضمن النسخة العادية الإنجليزية والروسية والأوكرانية. في النسخة المحمولة، نزّل اللغة التي تريدها عند أول تشغيل. يمكن اختيار لغة الواجهة بشكل مستقل.|اللغات وأنظمة الكتابة|حزم الكلام|ابحث عن لغة|مضمّن|جرّب اسمًا آخر أو رمز اللغة.
الأسئلة الشائعة|هل أحتاج إلى اشتراك؟|TinyVoice مجاني. يمكنك الإملاء دون حساب أو اشتراك أو مفتاح API.|أين تُحفظ التسجيلات؟|يعالج tinyasr الصوت في ذاكرة حاسوبك. لا يحفظ TinyVoice التسجيلات. تظل آخر ١٠٠ نتيجة متاحة حتى إنهاء التطبيق. قد يبقى النص المنسوخ في الحافظة.|متى أحتاج إلى الإنترنت؟|لتنزيل حزم الكلام والتحقق من التحديثات عبر GitHub. بعد التثبيت يمكنك الإملاء دون اتصال. يمكن تعطيل تحديثات التطبيق والنماذج كلٌّ على حدة.|لماذا لم يظهر النص؟|في macOS امنح TinyVoice إذن تسهيلات الاستخدام. الصق النص يدويًا إذا غيّرت النافذة أو بدأت بزر الميكروفون أو كنت تستخدم Wayland.|أي نسخة أنزّل؟|على Windows x64، اختر ملف EXE للتثبيت أو فك ضغط ملف ZIP المحمول وشغّل TinyVoice.exe. اختر DMG لأجهزة Mac بمعالج Apple، وAppImage أو DEB أو RPM لنظام Linux x64. قد يظهر تحذير لأن إصدار Mac غير موثّق من Apple وإصدارات Windows بلا شهادة ناشر.
تنزيل TinyVoice|الكود المصدري|تطوير|دعم المشروع|رسوم GRAM المتحركة من تيليجرام وحقوقها تعود إلى صاحبها.|القائمة|نجوم GitHub|العودة إلى الأعلى|الدعم|تطبيق TinyVoice مجاني. إذا وفّر لك الوقت، يمكنك دعم تطويره بالتبرع بعملة GRAM.|نسخ العنوان|رمز QR|التطبيق|المشروع|كل الإصدارات
`,
)

add(
  'hi',
  `
सुविधाएँ|भाषाएँ|सवाल|डाउनलोड|साइट की भाषा|गाइड|बंद करें|संस्करण
हर ऐप में|बोलकर लिखें|शॉर्टकट दबाएँ और बोलें। TinyVoice आपके शब्द वहीं लिखता है जहाँ कर्सर है।|डाउनलोड करें|सिस्टम चुनें|मुफ़्त
सुन रहा हूँ…|लिख रहा हूँ…|बोलना शुरू करें|सिस्टम|रोकें|डेमो चलाएँ|कॉपी करें|कॉपी हो गया|इतिहास|सेटिंग्स
पाँच बजे पार्क के पास वाले कैफ़े में मिलते हैं।|दोपहर के खाने के बाद डिज़ाइन भेज दूँगा।|कॉफ़ी, दूध और ताज़ी ब्रेड खरीदनी है।
ऑफ़लाइन काम करता है|बोलकर लिखने के 76 विकल्प|ओपन सोर्स
बोलकर कैसे लिखें|अपना शॉर्टकट चुनें|एक कुंजी या कई कुंजियों का मेल चुनें। शुरू और बंद करने के लिए एक-एक बार दबाएँ या बोलते समय दबाकर रखें।|डिक्टेशन बार|बार को खींचकर कहीं भी रखें। छोटे आकार में आवाज़ की तरंग और बड़े आकार में साथ ही शब्द भी दिखाई देते हैं।|कर्सर पर पेस्ट करें|ईमेल, चैट या नोट में सीधे बोलकर लिखें। विंडो बदलने पर टेक्स्ट क्लिपबोर्ड में रहता है।|ऑडियो से टेक्स्ट|TinyVoice मेन्यू से रिकॉर्डिंग खोलें और इतिहास से टेक्स्ट कॉपी करें।
डिक्टेशन के आँकड़े|देखें कि आपने कितने शब्द बोले और आपकी बोलने की रफ़्तार क्या थी। अपनी टाइपिंग की गति सेट करके जानें कि आपने लगभग कितना समय बचाया।|एक हफ़्ते का उदाहरण|बचा समय|कुल शब्द|शब्द प्रति मिनट|डिक्टेशन
डिक्टेशन की भाषाएँ|मानक संस्करण में अंग्रेज़ी, रूसी और यूक्रेनी शामिल हैं। पोर्टेबल संस्करण पहली बार खोलते समय अपनी भाषा डाउनलोड करें। इंटरफ़ेस की भाषा अलग से चुन सकते हैं।|भाषाएँ और लिपियाँ|स्पीच पैक|भाषा खोजें|शामिल है|दूसरा नाम या भाषा का कोड आज़माएँ।
अक्सर पूछे जाने वाले सवाल|क्या सदस्यता ज़रूरी है?|TinyVoice मुफ़्त है। खाते, सदस्यता या API कुंजी की ज़रूरत नहीं है।|रिकॉर्डिंग कहाँ रहती है?|tinyasr आपके कंप्यूटर की मेमोरी में आवाज़ को टेक्स्ट में बदलता है। रिकॉर्डिंग सहेजी नहीं जाती। ऐप से बाहर निकलने तक पिछले 100 टेक्स्ट उपलब्ध रहते हैं। कॉपी किया गया टेक्स्ट क्लिपबोर्ड में रह सकता है।|इंटरनेट कब चाहिए?|स्पीच पैक डाउनलोड करने और GitHub पर अपडेट जाँचने के लिए। उसके बाद आप ऑफ़लाइन लिख सकते हैं। ऐप और मॉडल के अपने आप होने वाले अपडेट अलग-अलग बंद कर सकते हैं।|टेक्स्ट क्यों नहीं आया?|macOS में TinyVoice को ऐक्सेसिबिलिटी की अनुमति दें। विंडो बदलने, माइक्रोफ़ोन बटन से शुरू करने या Wayland पर काम करने पर टेक्स्ट खुद पेस्ट करें।|कौन सी फ़ाइल डाउनलोड करूँ?|Windows x64 पर TinyVoice इंस्टॉल करने के लिए EXE चुनें या पोर्टेबल ZIP को अनज़िप करके TinyVoice.exe चलाएँ। Apple चिप वाले Mac के लिए DMG और Linux x64 के लिए AppImage, DEB या RPM चुनें। Apple ने Mac संस्करण को नोटराइज़ नहीं किया है और Windows संस्करणों के पास प्रकाशक का प्रमाणपत्र नहीं है। इसलिए चेतावनी दिखाई दे सकती है।
TinyVoice डाउनलोड करें|सोर्स कोड|डेवलपर|प्रोजेक्ट में सहयोग करें|GRAM का ऐनिमेशन Telegram से लिया गया है और इसके अधिकार इसके रचनाकार के पास हैं।|मेन्यू|GitHub स्टार|ऊपर जाएँ|सहयोग|TinyVoice मुफ़्त है। अगर इससे आपका समय बचता है, तो आप GRAM में दान देकर इसके विकास में मदद कर सकते हैं।|पता कॉपी करें|QR कोड|ऐप|प्रोजेक्ट|सभी संस्करण
`,
)

add(
  'bn',
  `
সুবিধা|ভাষা|প্রশ্ন|ডাউনলোড|সাইটের ভাষা|নির্দেশিকা|বন্ধ করুন|সংস্করণ
যেকোনো অ্যাপে|মুখে বলে লিখুন|শর্টকাট চাপুন আর কথা বলুন। কার্সর যেখানে আছে, TinyVoice সেখানেই লিখে দেবে।|ডাউনলোড করুন|সিস্টেম বাছুন|বিনামূল্যে
শুনছি…|লিখছি…|বলা শুরু করুন|সিস্টেম|বিরতি|ডেমো দেখুন|কপি করুন|কপি হয়েছে|ইতিহাস|সেটিংস
পাঁচটায় পার্কের পাশের ক্যাফেতে দেখা হবে।|দুপুরের খাবারের পর নকশা পাঠাব।|কফি, দুধ আর টাটকা রুটি কিনতে হবে।
অফলাইনে চলে|কথা লেখার ৭৬টি বিকল্প|ওপেন সোর্স
যেভাবে কাজ করে|নিজের শর্টকাট|একটি কী বা একাধিক কী বাছুন। শুরু করতে একবার আর থামতে আবার চাপুন। চাইলে কথা বলার সময় চেপে রাখুন।|ভাসমান বার|বারটি টেনে পছন্দের জায়গায় রাখুন। ছোট বারে শব্দতরঙ্গ আর বড় বারে কথার সঙ্গে সঙ্গে লেখাও দেখা যায়।|কার্সরে পেস্ট|ইমেল, চ্যাট বা নোটে সরাসরি বলুন। উইন্ডো বদলালে লেখা ক্লিপবোর্ডে থাকবে।|অডিও থেকে লেখা|TinyVoice মেনু থেকে রেকর্ডিং খুলে ইতিহাস থেকে লেখা কপি করুন।
ডিকটেশনের পরিসংখ্যান|দেখুন কতটি শব্দ বলেছেন আর কত দ্রুত বলেছেন। টাইপ করার গতি সেট করে কতটা সময় বাঁচিয়েছেন তার ধারণা পান।|এক সপ্তাহের উদাহরণ|সময় সাশ্রয়|মোট শব্দ|প্রতি মিনিটে শব্দ|ডিকটেশন
কথা বলার ভাষা|সাধারণ সংস্করণে ইংরেজি, রুশ ও ইউক্রেনীয় আছে। পোর্টেবল সংস্করণ প্রথমবার খুললে পছন্দের ভাষা ডাউনলোড করুন। ইন্টারফেসের ভাষা আলাদাভাবে বাছতে পারেন।|ভাষা ও লিপি|স্পিচ প্যাক|ভাষা খুঁজুন|অন্তর্ভুক্ত|অন্য নাম বা ভাষার কোড দিয়ে খুঁজুন।
সাধারণ প্রশ্ন|সাবস্ক্রিপশন লাগবে কি?|TinyVoice বিনামূল্যে ব্যবহার করা যায়। অ্যাকাউন্ট, সাবস্ক্রিপশন বা API কী লাগে না।|রেকর্ডিং কোথায় থাকে?|tinyasr আপনার কম্পিউটারের মেমোরিতে অডিও প্রক্রিয়া করে। রেকর্ডিং সংরক্ষণ করা হয় না। অ্যাপ থেকে বের হওয়া পর্যন্ত শেষ ১০০টি লেখা পাওয়া যায়। কপি করা লেখা ক্লিপবোর্ডে থেকে যেতে পারে।|কখন ইন্টারনেট লাগবে?|স্পিচ প্যাক ডাউনলোড ও GitHub থেকে আপডেট দেখতে। তারপর অফলাইনে কাজ করা যায়। অ্যাপ ও মডেলের স্বয়ংক্রিয় আপডেট আলাদাভাবে বন্ধ করা যায়।|লেখা দেখা যাচ্ছে না কেন?|macOS-এ TinyVoice-কে অ্যাক্সেসিবিলিটির অনুমতি দিন। উইন্ডো বদলালে, মাইক্রোফোন বোতাম দিয়ে শুরু করলে বা Wayland ব্যবহার করলে নিজে পেস্ট করুন।|কোন ফাইল ডাউনলোড করব?|Windows x64-এ TinyVoice ইনস্টল করতে EXE বাছুন অথবা পোর্টেবল ZIP খুলে ফাইলগুলো বের করে TinyVoice.exe চালান। Apple চিপের Mac-এর জন্য DMG এবং Linux x64-এর জন্য AppImage, DEB বা RPM বাছুন। Mac সংস্করণটি Apple দ্বারা নোটারাইজ করা হয়নি এবং Windows সংস্করণগুলোর প্রকাশক সনদ নেই। তাই সতর্কতা দেখা যেতে পারে।
TinyVoice ডাউনলোড করুন|সোর্স কোড|নির্মাতা|প্রকল্পে সহায়তা করুন|GRAM অ্যানিমেশনটি Telegram থেকে নেওয়া। স্বত্ব এর নির্মাতার।|মেনু|GitHub স্টার|উপরে যান|সহায়তা|TinyVoice বিনামূল্যে ব্যবহার করা যায়। এটি সময় বাঁচালে GRAM দিয়ে অনুদান পাঠিয়ে উন্নয়নে সহায়তা করতে পারেন।|ঠিকানা কপি করুন|QR কোড|অ্যাপ|প্রকল্প|সব সংস্করণ
`,
)

add(
  'ur',
  `
خصوصیات|زبانیں|سوالات|ڈاؤن لوڈ|سائٹ کی زبان|رہنما|بند کریں|ورژن
ہر ایپ میں|بول کر لکھیں|شارٹ کٹ دبائیں اور بولیں۔ TinyVoice آپ کی بات وہاں لکھتا ہے جہاں کرسر ہو۔|ڈاؤن لوڈ برائے|سسٹم چنیں|مفت
سن رہا ہوں…|لکھ رہا ہوں…|بولنا شروع کریں|سسٹم|توقف|ڈیمو دیکھیں|کاپی کریں|کاپی ہو گیا|سابقہ متن|ترتیبات
پانچ بجے پارک کے پاس کیفے میں ملتے ہیں۔|دوپہر کے کھانے کے بعد ڈیزائن بھیج دوں گا۔|کافی، دودھ اور تازہ روٹی خریدنی ہے۔
آف لائن کام کرتا ہے|بول کر لکھنے کے 76 اختیارات|اوپن سورس
بول کر کیسے لکھیں|اپنا شارٹ کٹ|ایک کلید یا کئی کلیدوں کا مجموعہ چنیں۔ شروع کرنے اور روکنے کے لیے ایک ایک بار دبائیں، یا بولتے وقت دبا کر رکھیں۔|ڈکٹیشن بار|بار کو گھسیٹ کر جہاں چاہیں رکھیں۔ چھوٹی بار میں آواز کی لہر اور بڑی بار میں ساتھ ساتھ متن بھی دکھائی دیتا ہے۔|کرسر پر چسپاں کریں|ای میل، چیٹ یا نوٹ میں براہ راست بولیں۔ ونڈو بدلنے پر متن کلپ بورڈ میں رہے گا۔|آڈیو سے متن|TinyVoice کے مینو سے ریکارڈنگ کھولیں اور سابقہ متن سے نقل کاپی کریں۔
املا کے اعداد و شمار|دیکھیں کہ آپ نے کتنے الفاظ بولے اور کس رفتار سے بولے۔ ٹائپ کرنے کی رفتار درج کر کے اندازہ لگائیں کہ آپ نے کتنا وقت بچایا۔|ایک ہفتے کی مثال|بچایا گیا وقت|کل الفاظ|الفاظ فی منٹ|املا
ڈکٹیشن کی زبانیں|معیاری ورژن میں انگریزی، روسی اور یوکرینی شامل ہیں۔ پورٹیبل ورژن پہلی بار کھولتے وقت اپنی زبان ڈاؤن لوڈ کریں۔ انٹرفیس کی زبان الگ چن سکتے ہیں۔|زبانیں اور رسم الخط|اسپیچ پیک|زبان تلاش کریں|شامل ہے|دوسرا نام یا زبان کا کوڈ آزمائیں۔
عام سوالات|کیا رکنیت ضروری ہے؟|TinyVoice مفت ہے۔ اکاؤنٹ، رکنیت یا API کلید کی ضرورت نہیں۔|ریکارڈنگ کہاں محفوظ ہوتی ہے؟|tinyasr کمپیوٹر کی میموری میں آواز کو متن بناتا ہے۔ ریکارڈنگ محفوظ نہیں ہوتی۔ ایپ سے نکلنے تک آخری 100 تحریریں دستیاب رہتی ہیں۔ کاپی کیا گیا متن کلپ بورڈ میں رہ سکتا ہے۔|انٹرنیٹ کب چاہیے؟|اسپیچ پیک ڈاؤن لوڈ کرنے اور GitHub پر اپ ڈیٹس دیکھنے کے لیے۔ اس کے بعد آپ آف لائن کام کر سکتے ہیں۔ ایپ اور ماڈل کی خودکار اپ ڈیٹس الگ بند کی جا سکتی ہیں۔|متن کیوں ظاہر نہیں ہوا؟|macOS میں TinyVoice کو رسائی کی اجازت دیں۔ اگر ونڈو تبدیل کی، مائیکروفون بٹن سے آغاز کیا یا Wayland استعمال کر رہے ہیں تو متن خود پیسٹ کریں۔|کون سی فائل ڈاؤن لوڈ کروں؟|Windows x64 پر TinyVoice انسٹال کرنے کے لیے EXE چنیں یا پورٹیبل ZIP سے فائلیں نکال کر TinyVoice.exe چلائیں۔ Apple چپ والے Mac کے لیے DMG اور Linux x64 کے لیے AppImage، DEB یا RPM چنیں۔ Mac ورژن کی Apple نے توثیق نہیں کی اور Windows ورژنز کے لیے ناشر کی سند نہیں ہے۔ اس لیے انتباہ ظاہر ہو سکتا ہے۔
TinyVoice ڈاؤن لوڈ کریں|سورس کوڈ|تیار کنندہ|منصوبے کی مدد کریں|GRAM کی اینیمیشن Telegram سے لی گئی ہے اور حقوق اس کے تخلیق کار کے ہیں۔|مینو|GitHub ستارے|اوپر جائیں|تعاون|TinyVoice مفت ہے۔ اگر یہ آپ کا وقت بچاتا ہے تو GRAM کا عطیہ دے کر اس کی ترقی میں مدد کریں۔|پتہ کاپی کریں|QR کوڈ|ایپ|منصوبہ|تمام ورژن
`,
)

export const seo = {
  en: [
    'en_US',
    'Free offline voice typing for Mac, Windows and Linux',
    'Use TinyVoice to dictate in any app and transcribe audio files. Speech stays on your computer. Choose from 76 languages and writing systems.',
  ],
  ru: [
    'ru_RU',
    'Голосовой ввод офлайн для macOS, Windows и Linux',
    'Бесплатная диктовка в любом приложении и расшифровка аудиофайлов. TinyVoice распознаёт речь на компьютере. Доступно 76 языков и вариантов письма.',
  ],
  zh: [
    'zh_CN',
    '适用于 macOS、Windows 和 Linux 的离线语音输入',
    '使用 TinyVoice 在任何应用中免费听写或转写音频文件。语音在电脑本地处理，支持 76 种语言及书写系统选项。',
  ],
  hi: [
    'hi_IN',
    'Mac, Windows और Linux पर ऑफ़लाइन बोलकर लिखें',
    'TinyVoice से किसी भी ऐप में मुफ़्त बोलकर लिखें और ऑडियो को टेक्स्ट में बदलें। आवाज़ आपके कंप्यूटर पर रहती है। भाषाओं और लिपियों के 76 विकल्प उपलब्ध हैं।',
  ],
  es: [
    'es_ES',
    'Dictado sin conexión para macOS, Windows y Linux',
    'Dicta gratis en cualquier aplicación y transcribe archivos de audio con TinyVoice. Tu voz se procesa en tu equipo. Elige entre 76 idiomas y escrituras.',
  ],
  ar: [
    'ar_SA',
    'إملاء صوتي دون إنترنت على macOS وWindows وLinux',
    'أملِ النصوص وفرّغ الملفات الصوتية مجانًا مع TinyVoice. تُعالج الأصوات على جهازك، مع ٧٦ خيارًا للغات وأنظمة الكتابة.',
  ],
  fr: [
    'fr_FR',
    'Dictée hors ligne sur macOS, Windows et Linux',
    'Dictez gratuitement dans vos applications et transcrivez vos fichiers audio. TinyVoice traite la voix sur votre ordinateur. 76 langues et écritures au choix.',
  ],
  bn: [
    'bn_BD',
    'Mac, Windows ও Linux-এ অফলাইনে মুখে বলে লিখুন',
    'TinyVoice দিয়ে বিনামূল্যে যেকোনো অ্যাপে বলে লিখুন এবং অডিও থেকে লেখা তৈরি করুন। আপনার কম্পিউটারেই কাজ হয়। ভাষা ও লিপির ৭৬টি বিকল্প আছে।',
  ],
  pt: [
    'pt_PT',
    'Ditado offline para macOS, Windows e Linux',
    'Dite em qualquer aplicativo e transcreva arquivos de áudio de graça com o TinyVoice. A voz é processada no seu computador. São 76 opções de idiomas e escritas.',
  ],
  id: [
    'id_ID',
    'Dikte luring untuk macOS, Windows, dan Linux',
    'Dikte di aplikasi apa pun dan transkripsikan audio gratis dengan TinyVoice. Suara diproses di komputer Anda. Ada 76 pilihan bahasa dan aksara.',
  ],
  ur: [
    'ur_PK',
    'Mac، Windows اور Linux پر آف لائن بول کر لکھیں',
    'TinyVoice کے ساتھ کسی بھی ایپ میں مفت بول کر لکھیں اور آڈیو کو متن میں بدلیں۔ آواز آپ کے کمپیوٹر پر رہتی ہے۔ زبانوں اور رسم الخط کے 76 اختیارات ہیں۔',
  ],
}
