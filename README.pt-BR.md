# Comparador de Fretes — ETS2 e ATS

[English (US)](README.md) · [Español](README.es.md) · **Português (Brasil)**

Um aplicativo web instalável (PWA) que compara fretes do **Euro Truck Simulator 2** e do **American Truck Simulator** e mostra qual paga mais **por hora real**.

> **Projeto de fã não oficial.** Sem vínculo, aprovação ou conexão com a SCS Software. *Euro Truck Simulator 2* e *American Truck Simulator* são marcas de seus respectivos proprietários. Este projeto não usa logotipos nem artes oficiais.

**App online:** <https://hallen013.github.io/freight-compare/>

## 1. O que ele faz

- Compara de **1 a 5 viagens** lado a lado (adicione e remova pelos botões).
- Para cada viagem, informe a **distância**, o **valor do frete** e o **peso da carga**. Opcionalmente, informe a **distância até a carga** (o trajeto vazio antes de pegá-la), que conta como tempo e combustível extras.
- Estima o **tempo real** de cada viagem como `tempo fixo + distância × ritmo da faixa de peso` (Leve, Média, Pesada, Muito pesada). Carga mais pesada é mais lenta, então o peso importa.
- Mostra, por viagem: tempo real total, valor por km (ou milha) e **valor por hora real** (a métrica principal).
- **Calibre com o seu cronômetro:** cronometre uma viagem real e o app aprende o seu ritmo para aquela faixa de peso.
- **Combustível opcional:** informe consumo médio e preço do combustível para ver também combustível usado, custo, lucro, lucro por km/milha e **lucro por hora real**.
- Destaca a viagem mais lucrativa e classifica todas as opções.
- Interface em **português (Brasil), inglês (EUA) e espanhol**. Na primeira abertura usa o idioma do aparelho (inglês se não for nenhum dos três).
- Unidades **métricas** (km, litros, km/L, toneladas) ou **imperiais** (milhas, galões americanos, mpg, libras); símbolo da moeda **€** ou **US$**.
- Instala como um app comum e funciona **100% offline**. Um aviso informa quando há uma nova versão. Suas viagens e configurações ficam salvas só no seu aparelho (nada é enviado para lugar nenhum).
- HTML, CSS e JavaScript puros: sem framework, sem servidor, sem etapa de build.

## 2. Como instalar

Abra primeiro o endereço do app no navegador e depois:

### Windows — Microsoft Edge
1. Abra o endereço do app no Edge.
2. Clique no **ícone de instalar** no canto direito da barra de endereços, ou abra o **menu … → Aplicativos → Instalar este site como um aplicativo**.
3. Confirme em **Instalar**. O app abre em uma janela própria e pode ser fixado no menu Iniciar ou na barra de tarefas.

### Windows — Google Chrome
1. Abra o endereço do app no Chrome.
2. Clique no **ícone de instalar** no canto direito da barra de endereços, ou abra o **menu ⋮ → Transmitir, salvar e compartilhar → Instalar página como app…** (o texto varia um pouco entre as versões do Chrome).
3. Confirme em **Instalar**. O app abre em uma janela própria, como a Calculadora do Windows.

### Android — Chrome
1. Abra o endereço do app no Chrome.
2. Toque no **menu ⋮ → Instalar app** (ou **Adicionar à tela inicial**) e confirme.
3. Abra pela tela inicial ou pela gaveta de apps.

### iPhone / iPad — Safari
1. Abra o endereço do app no **Safari**.
2. Toque no botão **Compartilhar** e depois em **Adicionar à Tela de Início**.
3. Toque em **Adicionar**. Abra pelo novo ícone na Tela de Início.

Depois do primeiro carregamento, o app funciona sem internet.

## 3. Como usar

1. **Preencha as viagens.** Para cada frete, digite a distância, o valor do frete e o peso da carga (todos aparecem na tela do frete). Viagens sem um desses campos aparecem como incompletas e ficam fora da comparação. Se a carga estiver longe, preencha a *Distância até a carga* (opcional).
2. **Confira a faixa de peso.** Cada viagem mostra a faixa em uma etiqueta:

   | Faixa | Peso da carga | Ritmo padrão (tempo real, além do tempo fixo) |
   |---|---|---|
   | Leve | menos de 15 t | 2,57 min por 100 km |
   | Média | 15 t a menos de 25 t | 4,33 min por 100 km |
   | Pesada | 25 t a menos de 40 t | 4,90 min por 100 km |
   | Muito pesada | 40 t ou mais | 5,18 min por 100 km (**estimado**, não medido) |

   Em unidades imperiais os mesmos limites aparecem em libras (convertidos de toneladas).
3. **Defina o seu ritmo (recomendado).** Os valores padrão são do autor (veja a seção 4) e os seus provavelmente serão diferentes. No cartão de qualquer viagem, toque em **Calibrar com esta viagem**, digite o tempo real do seu cronômetro e toque em **Salvar como meu ritmo**. Comece o cronômetro quando sair com o reboque engatado e pare perto da vaga. **Não** inclua o trajeto até a carga. O ritmo daquela faixa de peso é atualizado (várias calibrações da mesma faixa são calculadas em média). Você também pode digitar o ritmo direto em *Configurações → Tempo real*, e **Restaurar** devolve o valor do autor.
4. **Tempo fixo por viagem** (padrão 5 min): os minutos reais que não dependem da distância, como sair do pátio, trechos lentos de cidade e estacionar. Altere em *Configurações → Tempo real*.
5. **Escolha idioma, unidades e moeda** em *Configurações*. A moeda só muda o símbolo. Trocar as unidades muda os rótulos, mas **não** converte os números já digitados, então digite os valores de novo ao trocar. Os valores de combustível são lembrados separadamente para cada sistema de unidades.
6. **Adicione combustível (opcional).** Preencha **os dois**: consumo médio e preço do combustível. Se algum estiver vazio, a comparação usa só o valor do frete.
7. **Leia os resultados.**
   - **Tempo real total** = tempo fixo + distância × ritmo da faixa de peso + distância até a carga × ritmo Leve.
   - **Valor por km/milha** = valor do frete ÷ distância.
   - **Valor por hora real** = valor do frete ÷ tempo real total em horas.
   - Com combustível: **combustível usado** = (distância + distância até a carga) ÷ consumo (km/L no métrico, mpg no imperial); **custo do combustível** = combustível usado × preço; **lucro** = valor do frete − custo do combustível; além do lucro por km/milha e do **lucro por hora real**.
   - A classificação usa o *lucro por hora real* quando o combustível está preenchido e o *valor por hora real* nos outros casos. A melhor viagem recebe destaque verde.

Lucro negativo aparece em vermelho.

## 4. Valores de referência do autor

Os ritmos padrão são medições do próprio autor, não dados oficiais do jogo:

- **Jogo:** Euro Truck Simulator 2.
- **Método:** uma viagem real por faixa de peso (Leve, Média e Pesada), na Alemanha. O cronômetro rodou desde o momento em que o caminhão começou a andar com o reboque engatado até chegar à área de estacionamento. O tempo fixo foi descontado antes de calcular o ritmo por km, para que uma medição em uma distância valha para outras distâncias.
- **Tempo fixo (5 min):** medido em um frete curto. Portos podem aumentá-lo um pouco.
- **Estilo de condução:** agressivo. Multas desligadas, passando em semáforo vermelho, usando o acostamento, bem acima do limite de velocidade e fast travel até a carga. Quem dirige normalmente vai levar mais tempo do que esses valores indicam.
- **Muito pesada (40 t ou mais):** não medida. O valor é extrapolado das outras três faixas e aparece como *estimado*.
- **Amostra:** uma única viagem por faixa, então trate os valores como indicativos e calibre com o seu próprio cronômetro.
- **Limites:** os limites de 15, 25 e 40 t vêm da observação do autor no jogo (ele passa a tratar a carga como pesada a partir de 25 t). Foram convertidos para libras nas unidades imperiais e **não foram verificados no American Truck Simulator**.

## 5. Publique a sua própria cópia no GitHub Pages

1. Entre no GitHub e clique em **Fork** neste repositório (ou crie um repositório público novo e envie todos estes arquivos para a raiz dele).
2. No seu repositório, abra **Settings → Pages**.
3. Em **Build and deployment → Source**, escolha **Deploy from a branch**. Selecione a branch **main** e a pasta **/ (root)** e clique em **Save**.
4. Aguarde um ou dois minutos. Seu app ficará em `https://SEU-USUARIO-GITHUB.github.io/NOME-DO-REPOSITORIO/`.
5. Se alterar qualquer arquivo depois, aumente também o `CACHE_VERSION` no início do `sw.js` (por exemplo `v1.1.0` → `v1.1.1`). Caso contrário, as cópias instaladas continuam usando os arquivos antigos. Quando você faz isso, os usuários veem um aviso de **"nova versão disponível"** e atualizam com um toque.

Para adicionar um idioma: copie `locales/en-US.js`, traduza os valores (não as chaves), adicione o novo idioma à lista `SUPPORTED` em `js/app.js` e ao `<select id="setLang">` em `index.html`, carregue o arquivo em `index.html` e inclua-o em `APP_FILES` no `sw.js`.

## Conteúdo do repositório

`index.html` · `css/style.css` · `js/calc.js` (cálculos) · `js/app.js` (interface) · `locales/` (textos por idioma) · `manifest.webmanifest` · `sw.js` (offline e atualizações) · `icons/`

## Licença

[MIT](LICENSE) © hallen013
