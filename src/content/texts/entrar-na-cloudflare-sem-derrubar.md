> [!definicao]
>
> Entrar **sem derrubar** é dividir a mudança em etapas pequenas, em que cada uma pode ser desfeita. A regra de ouro: primeiro muda **quem responde**, e só depois muda **por onde o tráfego passa**.

> [!analogia] Trocar a ponte com carros passando
>
> A equipe constrói a ponte nova **ao lado** da velha. Testa com um caminhão vazio. Depois desvia uma faixa, observa, e só então a outra. A ponte velha fica em pé até o fim.

```animacao
ponte-nova-ao-lado-cloudflare
```

## O roteiro

**Do antigo para o novo**

```fluxo
Uma semana antes: anote registros, serviços e senhas
Um dia antes: baixe o TTL e desligue o DNSSEC antigo
Adicione o domínio e deixe todos os registros no cinza
Compare a lista com a antiga, linha por linha
Troque os nameservers e espere ficar Active
Confira se o certificado da borda está ativo
Libere os endereços da Cloudflare no servidor
Passe um subdomínio pouco usado para o laranja
Deu certo? Passe o www e a raiz
Ligue o DNSSEC pela Cloudflare
```

## Por que tudo no cinza primeiro

Com a nuvem cinza, a Cloudflare só responde endereços, igual ao DNS antigo. Se algo falhar, a culpa é de um registro. Com tudo laranja no primeiro minuto, a falha pode ser do registro, do cadeado, do firewall ou do cache, todos ao mesmo tempo.

## As três quedas mais comuns

| O que acontece | A causa | Como evitar |
| --- | --- | --- |
| Muitos redirecionamentos | Modo **Flexible** com um servidor que força `https` | Use [Full (strict)](/conceitos/modos-de-ssl-da-cloudflare) |
| Aviso de site inseguro | O certificado da borda ainda não saiu | Espere aparecer como **Active** em SSL/TLS, Edge Certificates |
| Erro 521 ou 522 | O firewall do servidor bloqueou a Cloudflare | Libere [as faixas de endereço dela](/conceitos/so-a-cloudflare-chega-na-origem) |

A lista de faixas é pública. No dia em que este texto foi escrito, a de endereços IPv4 tinha este tamanho:

```bash
curl -s https://www.cloudflare.com/ips-v4 | grep -c /
```

```text quantas faixas
15
```

## Antes de tocar no laranja

- [ ] O servidor tem certificado próprio, válido
- [ ] O modo do SSL/TLS está em Full (strict)
- [ ] O servidor aceita as faixas da Cloudflare
- [ ] O programa lê o visitante em `CF-Connecting-IP`
- [ ] Nenhuma página com login vai para o cache
- [ ] Sei qual é o plano de volta

## O plano de volta

Escreva antes, com calma, porque na hora do susto ninguém pensa direito:

```ramos
Deu errado. E agora?
Só um subdomínio falhou -> Volte aquele registro para o cinza
O site todo falhou depois do laranja -> Todos no cinza, ou Pause
O DNS está errado -> Corrija o registro na Cloudflare
Nada resolveu -> Devolva os nameservers antigos, e espere horas
```

Repare na ordem: do mais rápido ao mais lento. Voltar uma nuvem leva minutos. Voltar os nameservers pode levar um dia.

> [!sim] Escolha a hora vazia
>
> Terça de manhã é melhor que sexta à noite. Você terá quem chame, e um dia inteiro para observar.

> [!nao] Mudar de hospedagem e entrar na Cloudflare no mesmo dia
>
> São duas mudanças. Se o site falhar, você não saberá qual das duas foi.

> [!atencao] Troque o IP do servidor depois
>
> O endereço antigo ficou público durante anos, e há sites que guardam esse histórico. Se o provedor permitir, peça um IP novo depois da ativação. A própria documentação recomenda.
