> [!definicao]
>
> O **Cloudflare Realtime** é a família de serviços para **conversas ao vivo por voz e vídeo** dentro do seu site ou aplicativo. Ele tem três peças: o **RealtimeKit**, com a sala pronta; o **SFU**, que reparte as imagens; e o **TURN**, que ajuda quem está atrás de uma rede fechada.

> [!analogia] Os desenhos da turma
>
> Trinta crianças querem dar um desenho a cada colega. Cada uma teria de fazer **vinte e nove cópias**. A professora resolve: você entrega **um** desenho, e ela tira as cópias e reparte. O SFU é essa professora, com vídeo no lugar do papel.

```animacao
desenhos-da-turma-cloudflare
```

## Por que precisa de alguém no meio

O navegador sabe fazer chamada sozinho, com o **WebRTC**, a tecnologia de voz e vídeo que ele já traz. Entre duas pessoas, vai direto. O problema é o grupo: sem ninguém no meio, cada um envia a câmera para **todos** os outros.

```js envios.mjs
const mbps = 1.5; // uma câmera

console.log("pessoas | direto: envia | com SFU: envia");
for (const n of [2, 4, 8, 20]) {
  const direto = (n - 1) * mbps;
  console.log(`${String(n).padStart(7)} | ${(direto + " Mbps").padStart(13)} | ${mbps} Mbps`);
}
```

```text quanto cada pessoa precisa enviar
pessoas | direto: envia | com SFU: envia
      2 |      1.5 Mbps | 1.5 Mbps
      4 |      4.5 Mbps | 1.5 Mbps
      8 |     10.5 Mbps | 1.5 Mbps
     20 |     28.5 Mbps | 1.5 Mbps
```

Com vinte pessoas, a internet de casa não aguenta. Com o **SFU** no meio (a sigla quer dizer "unidade que encaminha seletivamente"), você envia a câmera **uma vez**, e ele repassa a quem precisa.

## As três peças

| Peça | O que entrega | Para quem |
| --- | --- | --- |
| **RealtimeKit** | telas, botões, papéis, gravação, transcrição | quer reunião no site logo |
| **SFU** | só o repasse, por API | já conhece WebRTC e quer controle total |
| **TURN** | um desvio para redes que bloqueiam | faz chamada por conta própria |

O RealtimeKit já usa o SFU e o TURN por baixo. É por ele que a documentação manda começar.

## Como uma sala nasce

**Consulta por vídeo com o RealtimeKit**

```fluxo
Seu servidor cria a reunião pela API
A paciente entra no site com o login dela
Seu servidor a adiciona como participante
A API devolve um passe só dela
O navegador abre a sala com esse passe
```

O **preset** define o que a pessoa pode fazer. O médico entra com um que compartilha tela e encerra a sala; a paciente, com outro mais simples. Numa aula, o professor fala e os alunos usam o chat.

> [!nao] O passe é pessoal
>
> Cada participante tem o seu, e a documentação pede para não reaproveitar. A chave da API fica no servidor; o navegador recebe só o passe.

## O que faz o TURN

Algumas redes, como as de empresas e hotéis, não deixam dois aparelhos conversarem direto. O TURN é um ponto de encontro: os dois falam com ele, e ele repassa. Em chamadas WebRTC, o conteúdo passa **cifrado**, e o TURN não consegue ver.

A sua chave do TURN fica no servidor e gera **usuário e senha que vencem**. É isso que vai para o navegador.

## Realtime ou Stream Live?

```ramos
O público fala?
Sim, todos podem aparecer -> Realtime
Alguns falam e muitos assistem -> Stream Live
Atendimento um a um -> Realtime
```

## Quanto custa

Página oficial, dezembro de 2026:

| Serviço | Grátis por mês | Depois |
| --- | --- | --- |
| RealtimeKit, com vídeo | 10 mil minutos de participante | US$ 0,002 o minuto |
| RealtimeKit, só voz | 10 mil minutos de participante | US$ 0,0005 o minuto |
| Gravação do RealtimeKit | 100 minutos | US$ 0,010 o minuto |
| SFU e TURN, juntos | 1.000 GB enviados | US$ 0,05 por GB |

**Minuto de participante** multiplica: dez pessoas por uma hora são 600 minutos. Uma clínica com 400 consultas de 30 minutos, duas pessoas em cada:

```js clinica.mjs
const minutos = 400 * 30 * 2;
const pagos = Math.max(0, minutos - 10_000);
console.log(minutos, "minutos de participante");
console.log("US$", (pagos * 0.002).toFixed(2), "no mês, sem gravação");
```

```text a conta da clínica
24000 minutos de participante
US$ 28.00 no mês, sem gravação
```

Transcrição e resumo usam o [Workers AI](/conceitos/workers-ai) e são cobrados à parte.

## Cuidados com gente de verdade

Voz e imagem são dados pessoais. Avise **antes** de gravar, peça o aceite, guarde só pelo tempo necessário e diga onde fica. Consulta médica pede cuidado maior ainda. Veja [LGPD na Cloudflare](/conceitos/lgpd-na-cloudflare).

> [!atencao] Comece pelo kit
>
> Quem quer uma sala no site começa pelo RealtimeKit. O SFU puro é para quem já sabe por que precisa dele.
