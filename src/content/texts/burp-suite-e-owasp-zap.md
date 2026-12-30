> [!definicao]
>
> **Burp Suite** e **ZAP** são **proxies de interceptação**: o navegador manda o pedido para eles, você olha, talvez altera, e só então segue para o site. É um [*man-in-the-middle*](/conceitos/man-in-the-middle) que você instala contra si, para testar o **seu** sistema.

> [!analogia] A carta aberta na mesa antes do correio
>
> Você escreveu, dobrou e ia lacrar. Abre de novo, relê, risca um número, põe outro. O correio entrega sem saber. Agora imagine que quem recebe só confere se o envelope é bonito.

```animacao
carta-na-mesa
```

## O que se aprende em um minuto

O formulário da cantina limita a quantidade a 5 e mostra o preço. O navegador manda isto:

```http
POST /pedido HTTP/1.1
Host: cantina.escola.example
Content-Type: application/json

{"item": "lanche", "quantidade": 2, "total": 16.00}
```

No proxy, o testador da escola troca `16.00` por `1.00` e solta. O que o servidor faz? Depende de quem o escreveu:

```py servidor.py
PRECO = {"lanche": 8.00, "suco": 5.00}

def confiante(p):
    return f"cobrado R$ {p['total']:.2f}"

def cuidadoso(p):
    if set(p) - {"item", "quantidade"} - {"total"}:
        return "recusado: campo desconhecido"
    if p.get("item") not in PRECO:
        return "recusado: item não existe"
    if not isinstance(p.get("quantidade"), int) or not 1 <= p["quantidade"] <= 5:
        return "recusado: quantidade fora de 1 a 5"
    return f"cobrado R$ {PRECO[p['item']] * p['quantidade']:.2f}"      # o total recebido é ignorado

for nome, p in {
    "como a tela manda": {"item": "lanche", "quantidade": 2, "total": 16.00},
    "total trocado": {"item": "lanche", "quantidade": 2, "total": 1.00},
    "quantidade 0,5": {"item": "lanche", "quantidade": 0.5, "total": 4.00},
}.items():
    print(f"{nome:<18} confiante: {confiante(p):<18} cuidadoso: {cuidadoso(p)}")
```

O resultado:

```text saída
como a tela manda  confiante: cobrado R$ 16.00   cuidadoso: cobrado R$ 16.00
total trocado      confiante: cobrado R$ 1.00    cuidadoso: cobrado R$ 16.00
quantidade 0,5     confiante: cobrado R$ 4.00    cuidadoso: recusado: quantidade fora de 1 a 5
```

A lição vale por todo o módulo de aplicações: **tudo o que vem do navegador é sugestão**. O limite na tela ajuda a pessoa honesta. Quem decide é o servidor.

## Qual dos dois?

| | ZAP | Burp Suite |
| --- | --- | --- |
| Preço | gratuito e livre | versão gratuita limitada; Pro paga |
| Varredura automática | sim | só na paga |
| Esteira de CI | feito para isso | edição própria |
| Curso oficial | documentação | [Web Security Academy](https://portswigger.net/web-security), gratuita e excelente |

Para automatizar no [ambiente de teste](/conceitos/dast-contra-o-ambiente-de-teste), ZAP. Para aprender e testar à mão, os dois servem, e o curso da PortSwigger foi escrito em volta do Burp.

## As partes

- **Histórico**: tudo o que passou. É onde se passa a maior parte do tempo.
- **Interceptar**: segura o pedido até você decidir.
- **Repetir** (*Repeater*): reenviar com uma mudança por vez.
- **Varredura passiva**: só olha o que passa e comenta. Segura.
- **Varredura ativa**: envia testes. **Só** em ambiente de teste, porque cria lixo, manda e-mails e pode derrubar.

## Montar sem se expor

O proxy abre o HTTPS com um certificado que ele cria. Para funcionar, o navegador precisa confiar nele. Isso é poder demais para o seu navegador de todo dia:

- [ ] use o navegador embutido, ou um **perfil separado**;
- [ ] nunca instale o certificado no sistema inteiro;
- [ ] proxy escutando só em `127.0.0.1`;
- [ ] **escopo** configurado: só os endereços autorizados;
- [ ] ao terminar, apague o perfil;
- [ ] o arquivo do projeto contém sessões e senhas. Cifre e tenha data para apagar.

O escopo evita o acidente clássico: a página de teste carrega algo de um serviço externo, e a ferramenta sai testando o que não é seu.

## O que ela revela do outro lado

No registro do servidor, a varredura ativa aparece como milhares de pedidos estranhos em minutos, muitos com erro. Se foi você, avise o time **antes** e anote horário e origem. Se não foi ninguém da casa, trate como tentativa.

O uso cuidadoso, um pedido por vez, quase não se distingue de alguém navegando. Por isso a defesa não pode depender de perceber a ferramenta. Depende da função `cuidadoso`.

- [ ] Uma pessoa do time sabe usar uma das duas.
- [ ] Toda regra de valor, limite e permissão existe no servidor.
- [ ] Varredura passiva em cada versão nova, no ambiente de teste.

> [!nao] Sem a ferramenta aberta
>
> O exemplo do servidor rodou em Python. O Burp e o ZAP não foram executados aqui, e a descrição segue a documentação.

> [!atencao] Comece pelo DevTools
>
> Clique com o botão direito em um pedido, copie como cURL, mude um número e reenvie para o **seu** sistema. É a mesma lição, sem instalar nada.

## Fontes

- [ZAP: primeiros passos](https://www.zaproxy.org/getting-started/)
- [PortSwigger: Web Security Academy](https://portswigger.net/web-security)
- [OWASP: guia de testes](https://owasp.org/www-project-web-security-testing-guide/)
