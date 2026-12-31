> [!definicao]
>
> **Robô** (*bot*) é um programa que visita sites sozinho. Uma parte grande do tráfego da internet é feita por eles. Há os **bons**, como o do Google, e os **ruins**, que testam senhas roubadas, copiam conteúdo e esgotam estoque. O trabalho é **separar**, e não barrar todos.

> [!analogia] O crachá do técnico
>
> Tocam a campainha: "sou da companhia de luz". O **uniforme** qualquer um compra. O morador esperto liga para a companhia, no número da conta de luz, e **confirma o nome**. O robô também diz quem é, e também é preciso confirmar.

```animacao
cracha-do-tecnico-cloudflare
```

## O uniforme: `User-Agent`

Todo pedido traz um cabeçalho em que o programa se apresenta. Só que ele é **um texto livre**. Escrever "Googlebot" nele leva dois segundos.

## A confirmação

Um robô **verificado** comprova a identidade de um destes jeitos:

| Prova | Como funciona |
| --- | --- |
| Lista de IPs | O dono publica de quais endereços ele sai |
| DNS reverso | O IP leva a um nome do dono, e o nome volta ao mesmo IP |
| Web Bot Auth | O pedido vai **assinado** com uma chave |

Veja a segunda prova passo a passo, com um DNS de mentira dentro do próprio programa:

```js confirmar.mjs
const nomeDoIp = {
  "192.0.2.10": "robo-1.buscador.example",
  "198.51.100.66": "robo-1.buscador.example",
  "203.0.113.5": "maquina.qualquer.example",
};
const ipDoNome = { "robo-1.buscador.example": "192.0.2.10", "maquina.qualquer.example": "203.0.113.5" };

function verificar(ip) {
  const nome = nomeDoIp[ip];
  if (!nome?.endsWith(".buscador.example")) return `falso: o IP leva a ${nome}`;
  if (ipDoNome[nome] !== ip) return `falso: ${nome} aponta para outro IP`;
  return "verdadeiro";
}
for (const ip of Object.keys(nomeDoIp)) console.log(ip.padEnd(14), verificar(ip));
```

```text três visitas que dizem ser "BuscadorBot"
192.0.2.10     verdadeiro
198.51.100.66  falso: robo-1.buscador.example aponta para outro IP
203.0.113.5    falso: o IP leva a maquina.qualquer.example
```

A volta (do nome para o IP) é a parte que importa: qualquer um põe o nome que quiser no **próprio** IP, mas não consegue mudar o DNS do dono do nome.

A Cloudflare faz essa conferência por você e publica a lista dos robôs verificados.

## O que há em cada plano

Em dezembro de 2026:

| Plano | Produto | O que faz |
| --- | --- | --- |
| Free | **Bot Fight Mode** | Liga ou desliga. Dá um teste que gasta processador do robô |
| Pro | **Super Bot Fight Mode** | Escolhe a ação para robôs certos e para verificados |
| Business | **Super Bot Fight Mode** | Também trata os "provavelmente robôs", com mais números |
| Enterprise | **Bot Management** | Uma **nota** de 1 a 99 em cada pedido, usável nas regras |

Na nota, **1** quer dizer "certamente robô" e **99**, "quase certamente gente".

Fica em **Security > Settings**, no filtro **Bot traffic**.

## Cuidado com a versão gratuita

O Bot Fight Mode vale para o **domínio inteiro** e **não aceita exceção**. Se você tem um aplicativo de celular, uma API para parceiros ou um script que chama o próprio site, eles podem ser barrados. Nesse caso, desligue e use regras próprias.

O Super Bot Fight Mode aceita exceções por uma regra com **Skip**.

```ramos
Ligo o Bot Fight Mode?
Quem usa o seu domínio?
Só pessoas no navegador -> pode ligar
Tem aplicativo ou API no mesmo domínio -> prefira regras próprias e Turnstile
WordPress -> ligue e veja se as tarefas internas continuam rodando
Pro ou Business -> use a versão Super, com exceção onde precisar
```

## Os ruins, por intenção

| Robô | O que quer | O que ajuda |
| --- | --- | --- |
| Testador de senhas | Entrar em contas | Limite no login, Turnstile, [senhas vazadas](/conceitos/senhas-vazadas-no-login) |
| Copiador de preços | Seu catálogo | Limite, Super Bot Fight Mode |
| Comprador automático | O estoque da promoção | Turnstile e [sala de espera](/conceitos/sala-de-espera) |
| Enviador de spam | Seu formulário | Turnstile |

> [!nao] `robots.txt` é um pedido, não uma trava
>
> O arquivo diz aos robôs o que você gostaria que lessem. Os bons obedecem. Os ruins às vezes o leem para descobrir os endereços que você **não** quer mostrar.

> [!atencao] Barrar o buscador custa caro
>
> Uma regra "se parece robô, bloqueie" que pega o Googlebot tira o site da busca em alguns dias. Antes de publicar uma regra dessas, exclua os robôs verificados e olhe o Search Console na semana seguinte.
