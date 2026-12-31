> [!definicao]
>
> A **detecção de credenciais vazadas** olha os pedidos de login que passam pela borda e verifica se aquela senha **já apareceu em algum vazamento** conhecido. A Cloudflare não decide por você: ela **marca** o pedido, e o seu servidor escolhe o que fazer.

> [!analogia] A chave copiada
>
> Você perde o chaveiro na praia. O chaveiro do bairro tem uma lista de **chaves encontradas por estranhos**. Quando alguém chega usando uma igual, ele avisa: "essa chave está por aí, troque a fechadura". Ele não diz que **você** é ladrão.

```animacao
chave-na-praia-cloudflare
```

## O ataque que isso atrapalha

Um site pequeno sofre um vazamento. Os criminosos pegam a lista de e-mails e senhas e **testam em outros sites**, com robôs. Funciona porque muita gente repete a senha. O nome é *credential stuffing*, e o artigo sobre [ataques a senhas](/conceitos/ataques-a-senhas-e-credential-stuffing) o explica pelo lado de quem defende.

O detalhe: a senha está **certa**. O seu login não tem como estranhar.

## Como conferir uma senha sem revelá-la

Parece contraditório comparar a sua senha com uma lista pública sem contar a ninguém qual é. O truque do *Have I Been Pwned*, uma das fontes que a Cloudflare usa, é o seguinte: transforma-se a senha num **resumo** (*hash*) e envia-se só **o comecinho** dele. O serviço devolve todos os vazados com aquele começo, e a comparação final é feita **do seu lado**.

O exemplo usa uma lista local de mentira:

```js conferir.mjs
import { createHash } from "node:crypto";
const resumo = (s) => createHash("sha1").update(s).digest("hex").toUpperCase();

const vazadas = ["123456", "senha123", "flamengo", "brasil2024"].map(resumo);

function servico(comeco) {
  return vazadas.filter((h) => h.startsWith(comeco)).map((h) => h.slice(5));
}
function foiVazada(senha) {
  const h = resumo(senha);
  const enviado = h.slice(0, 5);
  return { enviado, vazada: servico(enviado).includes(h.slice(5)) };
}
for (const s of ["senha123", "girafa-toma-cafe-as-7"]) console.log(s.padEnd(22), foiVazada(s));
```

O resultado:

```text saída
senha123               { enviado: '3DECD', vazada: true }
girafa-toma-cafe-as-7  { enviado: 'FAB65', vazada: false }
```

Quem recebeu só cinco letras do resumo não sabe qual senha foi digitada. Aqui o SHA-1 serve de **etiqueta para comparar**. Para **guardar** senhas ele não serve: veja [hash, sal e senhas](/conceitos/hash-sal-e-senhas).

Segundo a documentação, a Cloudflare não guarda nem registra a senha em texto durante a conferência.

## O que cada plano enxerga

Em dezembro de 2026:

| Cabeçalho que chega ao servidor | Significado | Planos |
| --- | --- | --- |
| `Exposed-Credential-Check: 4` | A **senha** já vazou | Todos |
| `Exposed-Credential-Check: 1` | O **par** usuário e senha vazou | Pro em diante |
| `2` e `3` | Usuário vazado, ou par parecido | Enterprise |

## Ligando

**Do painel ao aviso**

```fluxo
Confira a detecção em Security > Settings, filtro Detection tools
Ligue a transformação que acrescenta o cabeçalho
Leia o cabeçalho no seu código de login
Peça a troca da senha quando ele aparecer
```

No plano Free a detecção já vem ligada. O cabeçalho fica em **Rules > Settings**, entre as [transformações prontas](/conceitos/mudar-cabecalhos-na-cloudflare), com o nome *Add Leaked Credentials Checks Header*.

Ela conhece os formulários de WordPress, Drupal, Joomla, Magento e outros, além de formatos comuns. Um login muito diferente pode não ser reconhecido, e ensinar o lugar dos campos é recurso do Enterprise.

## O que o servidor faz

```js login.mjs
export function depoisDoLogin(senhaCerta, cabecalhos) {
  const aviso = cabecalhos["exposed-credential-check"];
  if (!senhaCerta) return "Usuário ou senha incorretos";
  if (aviso === "1") return "Confirmar pelo e-mail e trocar a senha agora";
  if (aviso === "4") return "Entrar e pedir uma senha nova";
  return "Entrar";
}
console.log(depoisDoLogin(true, {}));
console.log(depoisDoLogin(true, { "exposed-credential-check": "4" }));
console.log(depoisDoLogin(true, { "exposed-credential-check": "1" }));
console.log(depoisDoLogin(false, { "exposed-credential-check": "1" }));
```

O resultado:

```text saída
Entrar
Entrar e pedir uma senha nova
Confirmar pelo e-mail e trocar a senha agora
Usuário ou senha incorretos
```

Na última linha, a resposta **não conta** que a senha é conhecida. Contar ajudaria quem está testando.

> [!nao] Um cabeçalho pode ser forjado
>
> Se alguém chega direto ao seu servidor, sem passar pela Cloudflare, escreve o cabeçalho que quiser. Aqui o risco é pequeno, porque ele só aumenta o cuidado. Mesmo assim, feche a [origem](/conceitos/so-a-cloudflare-chega-na-origem).

> [!atencao] Senha limpa não quer dizer senha boa
>
> A lista só tem o que já foi descoberto. Ofereça [passkeys ou verificação em duas etapas](/conceitos/mfa-e-passkeys): aí a senha vazada, sozinha, não abre a conta.
