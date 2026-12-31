> [!definicao]
>
> Além de publicar nomes, o túnel pode **anunciar uma faixa de IPs** da sua rede interna. Quem tem o cliente da Cloudflare no computador passa a abrir `10.0.0.5` de casa, como se estivesse no escritório, **sem** que esse endereço exista na internet.

> [!analogia] O ramal de fora
>
> No escritório, você disca **204** e fala com o estoque. Em casa, 204 não é nada. Se o celular da empresa sabe que "ramal de três dígitos vai pela **central da firma**", o 204 funciona de qualquer lugar. As outras ligações seguem pela operadora comum.

```animacao
ramal-de-fora-cloudflare
```

## Tunnel ou Mesh para isso?

Os dois servem. Em dezembro de 2026, a documentação indica o [Mesh](/conceitos/cloudflare-mesh) para redes privadas novas. O túnel com rota continua funcionando e faz sentido quando você **já tem** o `cloudflared` instalado e as conexões partem só das pessoas para os servidores.

## As três configurações

**Do notebook ao servidor interno**

```fluxo
No painel, a rota: 10.20.0.0/16 fica atrás do túnel escritorio
No cliente, a faixa sai da lista de exclusão
No Gateway, a regra: quem pode chegar aonde
A pessoa abre http://10.20.0.5 e a página aparece
```

**1. A rota.** Em **Networking > Routes**, crie uma rota do tipo *Tunnel CIDR* com a faixa. Anuncie o **menor pedaço** que resolve: se só interessa um servidor, use `10.20.0.5/32`.

**2. O cliente.** Por padrão, ele **não** manda para a Cloudflare as faixas de rede interna (`10.0.0.0/8`, `172.16.0.0/12` e `192.168.0.0/16`). É de propósito: assim a impressora de casa continua funcionando. Essa lista se chama **Split Tunnels**, e é preciso tirar dela a sua faixa.

**3. A regra.** Sem ela, **todos** os aparelhos inscritos chegam a tudo.

## A conta que confunde

Você precisa tirar `10.20.0.0/16` da exclusão, mas a lista tem `10.0.0.0/8` inteiro. A saída é apagar o `/8` e **recolocar os pedaços que sobram**. O programa calcula:

```js subtrair.mjs
const paraNumero = (ip) => ip.split(".").reduce((n, p) => n * 256 + Number(p), 0);
const paraIp = (n) => [24, 16, 8, 0].map((d) => Math.floor(n / 2 ** d) % 256).join(".");

function subtrair(base, bits, tirar, bitsTirar) {
  if (bits === bitsTirar) return [];
  const meio = 2 ** (32 - bits - 1);
  const [a, b] = [base, base + meio];
  const estaNaSegunda = tirar >= b;
  const inteira = estaNaSegunda ? a : b;
  return [`${paraIp(inteira)}/${bits + 1}`, ...subtrair(estaNaSegunda ? b : a, bits + 1, tirar, bitsTirar)];
}
const resto = subtrair(paraNumero("10.0.0.0"), 8, paraNumero("10.20.0.0"), 16);
console.log("apague 10.0.0.0/8 e ponha:");
console.log(resto.join("\n"));
```

O resultado:

```text saída
apague 10.0.0.0/8 e ponha:
10.128.0.0/9
10.64.0.0/10
10.32.0.0/11
10.0.0.0/12
10.24.0.0/13
10.16.0.0/14
10.22.0.0/15
10.21.0.0/16
```

A página da documentação tem uma calculadora que faz o mesmo. A alternativa é o modo **Include**: em vez de dizer o que **não** vai, você lista só o que **vai**. Para acesso a uma rede interna, costuma ser mais claro.

## Nomes internos

Ninguém decora IP. Se a empresa tem um DNS interno que conhece `wiki.interno`, há dois caminhos:

- mandar as consultas de `interno` para esse servidor, com um **resolvedor por domínio** no Gateway;
- criar uma **rota por nome**, que leva `wiki.interno` ao túnel sem depender do IP.

## Não abre. E agora?

```ramos
O IP interno não responde
Teste nesta ordem
O cliente está conectado e no modo certo? -> precisa ser o que leva tráfego, e não só DNS
A faixa saiu da exclusão? -> é o esquecimento mais comum
A máquina do túnel alcança o IP? -> teste com curl nela
Alguma regra do Gateway barrou? -> veja os registros de rede
```

## Faixas iguais em lugares diferentes

A filial A e a filial B usam `192.168.1.0/24`. Quem está certo? As **redes virtuais** (*virtual networks*) resolvem: cada filial fica numa, e a pessoa escolhe no cliente em qual quer estar.

> [!nao] A rede de casa também tem números
>
> Se a casa do funcionário usa `192.168.1.0/24` e o escritório também, o computador prefere a rede local. É mais uma razão para dar ao escritório uma faixa pouco comum, como `10.87.0.0/16`.

> [!atencao] Uma faixa larga demais é um presente
>
> Anunciar `10.0.0.0/8` "para não ter trabalho" dá a qualquer notebook inscrito um caminho até o banco, as câmeras e a impressora. Se esse notebook pega um vírus, o vírus ganha o mesmo caminho. Comece pequeno.
