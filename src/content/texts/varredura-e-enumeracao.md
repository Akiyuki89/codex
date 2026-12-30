> [!definicao]
>
> **Varredura** é descobrir quais máquinas e portas respondem. **Enumeração** é conversar com cada serviço e colher detalhes: nome, versão, usuários, pastas, funções.

> [!analogia] Bater palma no portão
>
> Você bate palma na rua. Em três casas, silêncio. Em duas, alguém responde. Essa foi a varredura. Agora ouça o que dizem: uma pergunta “quem é?”. A outra grita da cozinha: “pode entrar, está só a vó, o cachorro foi no veterinário”.

```animacao
palma-no-portao
```

## Onde uma termina e a outra começa

| | Varredura | Enumeração |
| --- | --- | --- |
| Pergunta | tem alguém? | quem é, e o que faz? |
| Volume | muitas, rápidas | poucas, demoradas |
| Resultado | lista de portas | lista de detalhes |
| Rastro | uma origem, muitos destinos | muitas perguntas a **um** serviço |

O [Nmap](/conceitos/nmap) faz a primeira e parte da segunda.

## O que os seus serviços contam

Dois servidores de teste em `127.0.0.1` com a mesma página. Um fala demais:

```text saída
porta 8111
  Server: PortalEscola/1.8 Python/3.12 (Ubuntu)
  X-Powered-By: Flask 3.0.1
  lia:     Senha incorreta para lia
  ninguem: Usuário não existe
porta 8112
  Server: web
  lia:     Usuário ou senha inválidos
  ninguem: Usuário ou senha inválidos
```

O primeiro entregou três coisas: o programa e a versão, a biblioteca usada, e **quem tem conta**. “Senha incorreta para lia” confirma que Lia existe. Com uma lista de nomes, monta-se a lista de contas sem errar nenhuma senha.

O segundo responde igual nos dois casos. Vale para a tela de entrada, para “esqueci a senha” e para o cadastro. O **tempo** de resposta também precisa ser parecido, senão ele conta a mesma história.

## Esconder a versão adianta?

Um pouco. Tira você da lista de quem procura “todos os que usam a 1.8” e reduz o ruído. **Não conserta** a 1.8. Primeiro atualize, depois cale.

| Serviço | Onde calar |
| --- | --- |
| Nginx | `server_tokens off;` |
| Apache | `ServerTokens Prod` e `ServerSignature Off` |
| PHP | `expose_php = Off` |
| aplicação | página de erro própria, sem pilha de chamadas |

## O que se vê do lado da defesa

Aqui o visitante já toca na sua casa:

- muitas portas, uma origem, poucos segundos: **varredura**;
- a mesma porta em muitas máquinas **internas**: varredura lateral, a mais séria;
- muitos nomes de usuário diferentes, todos com erro: enumeração de contas;
- dezenas de páginas que não existem: [enumeração de conteúdo](/conceitos/ffuf-e-listas-de-palavras).

No ATT&CK, aparece como *Active Scanning* (T1595) de fora e *Network Service Discovery* (T1046) de dentro. De fora é ruído diário. De dentro, investigue sempre.

## Encolher a resposta

- [ ] Porta que não precisa estar aberta, fechada. É a melhor de todas.
- [ ] Serviço interno escutando só no endereço interno.
- [ ] Mesma mensagem para conta que existe e que não existe.
- [ ] Limite de tentativas por origem **e** por conta.
- [ ] Listagem de pastas e de funções da API desligada para quem não entrou.
- [ ] Alerta para varredura que nasce dentro da rede.

> [!nao] Servidores de teste
>
> As duas portas existiram por quatro segundos, só nesta máquina. As versões mostradas são texto inventado.

> [!atencao] Erre a sua senha
>
> Entre no sistema da escola com o seu usuário e senha errada. Depois com um usuário inventado. As mensagens são idênticas? Leva um minuto, e a resposta costuma surpreender.

## Fontes

- [ATT&CK T1046: Network Service Discovery](https://attack.mitre.org/techniques/T1046/)
- [OWASP WSTG: enumeração de contas](https://owasp.org/www-project-web-security-testing-guide/)
