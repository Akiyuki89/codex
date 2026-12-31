> [!definicao]
>
> O **Cloudflare One Client** é um programa que roda no notebook ou no celular e **manda o tráfego dele pela Cloudflare**. Assim as regras da empresa valem no escritório, em casa e no aeroporto. Até há pouco tempo ele se chamava **WARP**, e muita gente ainda usa esse nome.

> [!analogia] O motorista da empresa
>
> O funcionário pode ir de qualquer lugar para qualquer lugar. O que muda é o carro: ele vai com o **motorista da empresa**, que conhece os endereços proibidos e anota as viagens. Para visitar a mãe no domingo, o trajeto combinado é a pé.

```animacao
motorista-da-empresa-cloudflare
```

## O mesmo programa, dois usos

| | Para você | Para a empresa |
| --- | --- | --- |
| Conta | Não precisa | Entra no **time** |
| Efeito | Criptografa o caminho até a Cloudflare | Aplica as [regras do Gateway](/conceitos/gateway-filtro-de-dns) |
| Quem decide | Você | O administrador |
| Alcança a rede interna | Não | Sim, se houver rota |

O uso pessoal está em [1.1.1.1 e WARP](/conceitos/dns-1-1-1-1). Daqui em diante falamos do uso pela empresa.

## O que passa por ele

O cliente cria um túnel com o protocolo **MASQUE** (o padrão atual) ou **WireGuard**, e leva junto as perguntas de DNS, criptografadas. Pela documentação de dezembro de 2026, há dois modos principais:

| Modo | Leva | Permite |
| --- | --- | --- |
| **Traffic and DNS** | Tudo | Filtro de DNS, de rede e de HTTP, rotas privadas e [postura](/conceitos/saude-do-aparelho) |
| **DNS-only** | Só o DNS | Só o filtro de nomes |

## O Split Tunnel em código

**Split Tunnel** quer dizer "túnel dividido". Ele é uma lista que diz o que fica **fora** (modo Exclude, o padrão) ou o que fica **dentro** (modo Include). Um IP pertence a uma faixa quando os primeiros bits são iguais:

```js dividir.mjs
const num = (ip) => ip.split(".").reduce((s, n) => s * 256 + Number(n), 0);
const dentro = (ip, faixa) => {
  const [base, bits] = faixa.split("/");
  const tam = 2 ** (32 - bits);
  return Math.floor(num(ip) / tam) === Math.floor(num(base) / tam);
};
const vaiPeloTunel = (ip, { modo, faixas }) => {
  const casou = faixas.some((f) => dentro(ip, f));
  return modo === "exclude" ? !casou : casou;
};

const padrao = { modo: "exclude", faixas: ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"] };
const ajustado = { modo: "exclude", faixas: ["172.16.0.0/12", "192.168.0.0/16"] };
const destinos = { "site público": "203.0.113.9", "impressora de casa": "192.168.0.30", "ERP da empresa": "10.20.0.5" };

for (const [nome, ip] of Object.entries(destinos))
  console.log(nome.padEnd(19), "padrão:", vaiPeloTunel(ip, padrao) ? "túnel " : "direto", "| ajustado:", vaiPeloTunel(ip, ajustado) ? "túnel" : "direto");
```

```text para onde vai cada destino
site público        padrão: túnel  | ajustado: túnel
impressora de casa  padrão: direto | ajustado: direto
ERP da empresa      padrão: direto | ajustado: túnel
```

No padrão, o ERP **não funciona** pelo cliente, porque a faixa `10.0.0.0/8` está na lista de fora. É a primeira coisa a conferir quando "o cliente conectou, mas o sistema não abre". O ideal é tirar só a parte que a empresa usa, e não a faixa inteira.

## Colocar no ar

**Do painel ao notebook**

```fluxo
Crie a organização e anote o nome do time
Ligue uma forma de login
Escreva a regra de inscrição: quem pode registrar aparelho
Instale o certificado, se for inspecionar HTTPS
Instale o cliente num aparelho de teste
Entre com o nome do time e faça login
```

O terceiro passo é o cadeado. A **regra de inscrição** (*device enrollment*) diz quais contas podem pôr um aparelho no time. Escreva algo como "e-mails terminados em `@exemplo.com.br`".

Para muitos notebooks, a instalação sai pronta pela ferramenta de gestão da empresa, como o Intune ou o Jamf, com o nome do time já preenchido.

## O que a pessoa pode desligar

O administrador decide se existe o botão de desconectar, se o cliente volta sozinho e se dá para sair do time. Deixar o botão ajuda no aeroporto, onde a página de login do Wi-Fi briga com o túnel. Existe uma opção que libera essa página por alguns minutos.

```ramos
O cliente conectou e algo não abre
Olhe primeiro o que exatamente falhou
Um endereço interno 10.x -> veja a lista do Split Tunnel
Um nome interno -> veja o DNS para domínios internos
Só um aplicativo, com erro de certificado -> tire-o da inspeção
Nada abre -> veja se há outra VPN ligada
```

> [!nao] Aparelho pessoal pede outra conversa
>
> No celular da própria pessoa, prefira o modo **Include**, só com os endereços da empresa. O resto da vida dela segue direto, e você nem fica sabendo por onde ela navegou.

> [!atencao] Diga às pessoas o que é visto
>
> Com o filtro ligado, a empresa enxerga os endereços visitados; com a inspeção de HTTPS, pode ver o conteúdo. Avise por escrito, explique o motivo e registre só o necessário. No Brasil, isso também é assunto da [LGPD](/conceitos/lgpd).
