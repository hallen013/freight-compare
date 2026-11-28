# Comparador de Fretes — ETS2 e ATS

[English (US)](README.md) · [Español](README.es.md) · **Português (Brasil)**

Um app web instalável (PWA) que compara fretes do **Euro Truck Simulator 2** e do **American Truck Simulator** e mostra qual paga mais **por hora real de jogo**.

> **Projeto de fã não oficial.** Sem vínculo, aprovação ou conexão com a SCS Software. *Euro Truck Simulator 2* e *American Truck Simulator* são marcas de seus respectivos proprietários. Este projeto não usa logotipos nem artes oficiais.

**App online:** `https://hallen013.github.io/freight-compare/` (troque pelo seu endereço depois de publicar)

## 1. O que o app faz

- Compara de **1 a 5 viagens** lado a lado (botões para adicionar e remover).
- Para cada viagem, você informa a **distância**, o **valor do frete** e o **tempo de viagem no jogo** (horas e minutos). Opcionalmente, informa o **tempo no jogo até chegar à carga**, que entra no tempo total.
- Converte o tempo do jogo em tempo real com uma **escala de tempo** ajustável (padrão: 4 segundos reais = 1 minuto no jogo).
- Mostra, por viagem: tempo real total, valor por km (ou milha) e **valor por hora real** (a métrica principal).
- **Combustível opcional:** informe o consumo médio e o preço do combustível para ver também o combustível usado, o custo, o lucro, o lucro por km/milha e o **lucro por hora real**.
- Destaca a viagem mais lucrativa e classifica todas as opções.
- Interface em **português (Brasil), inglês (EUA) e espanhol**. Na primeira abertura usa o idioma do aparelho (inglês se não for nenhum dos três).
- Unidades **métricas** (km, litros, L/100 km) ou **imperiais** (milhas, galões americanos, mpg); moeda **€** ou **US$** (só o símbolo).
- Instala como um app comum e funciona **100% offline**. Viagens e configurações ficam salvas só no seu aparelho (nada é enviado para lugar nenhum).
- HTML, CSS e JavaScript puro: sem framework, sem servidor, sem etapa de build.

## 2. Como instalar

Primeiro abra o endereço do app no navegador. Depois:

### Windows — Microsoft Edge
1. Abra o endereço do app no Edge.
2. Clique no **ícone de instalar** no canto direito da barra de endereços, ou abra o **menu … → Aplicativos → Instalar este site como um aplicativo**.
3. Confirme em **Instalar**. O app abre em janela própria e pode ser fixado no menu Iniciar ou na barra de tarefas.

### Windows — Google Chrome
1. Abra o endereço do app no Chrome.
2. Clique no **ícone de instalar** no canto direito da barra de endereços, ou abra o **menu ⋮ → Transmitir, salvar e compartilhar → Instalar página como app…** (o texto varia um pouco entre as versões do Chrome).
3. Confirme em **Instalar**. O app abre em janela própria, como a Calculadora do Windows.

### Android — Chrome
1. Abra o endereço do app no Chrome.
2. Toque no **menu ⋮ → Instalar app** (ou **Adicionar à tela inicial**) e confirme.
3. Abra pelo ícone na tela inicial ou na lista de apps.

### iPhone / iPad — Safari
1. Abra o endereço do app no **Safari**.
2. Toque no botão **Compartilhar** e depois em **Adicionar à Tela de Início**.
3. Toque em **Adicionar**. Abra pelo novo ícone na Tela de Início.

Depois do primeiro carregamento, o app funciona sem internet.

## 3. Como usar

1. **Preencha as viagens.** Para cada frete, digite a distância, o valor e o tempo de viagem no jogo. Se quiser contar também o tempo para chegar à carga, preencha o campo opcional *Tempo até a carga*. Viagens com algum campo obrigatório faltando aparecem como incompletas e ficam fora da comparação.
2. **Troque o idioma** em *Configurações → Idioma*.
3. **Ajuste a escala de tempo** em *Configurações → Escala de tempo*: quantos segundos reais equivalem a 1 minuto no jogo. O padrão é 4. Para calibrar no seu jogo, cronometre quantos segundos reais dura 1 minuto no jogo e digite esse número.
4. **Escolha unidades e moeda.** Métrico usa km, litros e L/100 km; imperial usa milhas, galões americanos e mpg. A moeda só muda o símbolo exibido. Trocar a unidade muda os rótulos, mas **não converte** os números já digitados; digite as distâncias de novo ao trocar. Os valores de combustível são lembrados separadamente para cada sistema de unidades.
5. **Informe o combustível (opcional).** Preencha **os dois** campos: consumo médio e preço. Se um deles estiver vazio, a comparação usa só o valor do frete.
6. **Interprete os resultados.**
   - **Tempo real total** = (tempo de viagem + tempo até a carga) × escala de tempo.
   - **Valor por km/milha** = valor do frete ÷ distância.
   - **Valor por hora real** = valor do frete ÷ tempo real total em horas.
   - Com combustível: **combustível usado** = distância × consumo (métrico) ou distância ÷ mpg (imperial); **custo** = combustível usado × preço; **lucro** = valor do frete − custo; além do lucro por km/milha e do **lucro por hora real**.
   - A classificação usa o *lucro por hora real* quando o combustível está preenchido e o *valor por hora real* nos demais casos. A melhor viagem recebe destaque verde.

Observações: o combustível é calculado só pela distância do frete (o trajeto até a carga soma tempo, mas não distância). Lucro negativo aparece em vermelho.

## 4. Publicar sua própria cópia no GitHub Pages

1. Entre no GitHub e clique em **Fork** neste repositório (ou crie um repositório público novo e envie todos estes arquivos para a raiz dele).
2. No seu repositório, abra **Settings → Pages**.
3. Em **Build and deployment → Source**, escolha **Deploy from a branch**. Selecione a branch **main** e a pasta **/ (root)** e clique em **Save**.
4. Aguarde um ou dois minutos. Seu app ficará em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.
5. Se alterar qualquer arquivo depois, aumente também o `CACHE_VERSION` no início do `sw.js` (por exemplo `v1` → `v2`). Senão, as cópias já instaladas continuam usando os arquivos antigos.

Para adicionar um idioma: copie `locales/en-US.js`, traduza os valores (não as chaves), inclua o novo idioma na lista `SUPPORTED` do `js/app.js` e no `<select id="setLang">` do `index.html`, carregue o arquivo no `index.html` e adicione-o em `APP_FILES` no `sw.js`.

## Conteúdo do repositório

`index.html` · `css/style.css` · `js/calc.js` (cálculos) · `js/app.js` (interface) · `locales/` (textos por idioma) · `manifest.webmanifest` · `sw.js` (offline) · `icons/`

## Licença

[MIT](LICENSE)
