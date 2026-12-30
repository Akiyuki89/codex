> [!definicao]
>
> Cada item do Top 10 fica mais claro em um caso concreto. Aqui o caso é sempre o mesmo: o **portal da escola**, onde responsáveis veem boletins, professores lançam notas e a cantina recebe pagamentos.

> [!analogia] A volta na feira com a avó
>
> Ela para em cada barraca. Aperta o tomate, cheira o peixe, confere a balança, pergunta quando chegou a alface. Em cada uma o defeito é outro, e o jeito de olhar também. No fim da rua, a sacola está boa.

```animacao
volta-na-feira
```

## A01. Controle de acesso quebrado

**Dá errado assim:** o portal confere se Rosa entrou, e esquece de conferir se o boletim pedido é da filha dela.
**Sinal:** uma conta abrindo muitos números em sequência; respostas 403 em série.
**Correção:** a pergunta “esta pessoa pode ver **este** registro?” é feita no servidor, a cada pedido, e a resposta padrão é não. [Artigo próprio](/conceitos/quebra-de-controle-de-acesso-e-idor).

## A02. Configuração insegura

**Dá errado assim:** página de erro com detalhes internos, painel de administração na internet, senha de fábrica, arquivo `.env` ao alcance.
**Sinal:** pedidos por caminhos que não existem no seu sistema, vindos de robôs.
**Correção:** configuração escrita, revisada e igual em todos os ambientes. A [cola de configurações](/conceitos/cheat-sheet-de-cabecalhos-e-configuracoes-seguras) ajuda.

## A03. Falhas na cadeia de suprimentos

**Dá errado assim:** uma biblioteca recebe uma versão maliciosa, e o portal a instala sozinho na madrugada.
**Sinal:** versão nova que ninguém pediu; a esteira conversando com endereço inédito.
**Correção:** versões travadas, espera de alguns dias para novidades, lista de peças. [Artigo próprio](/conceitos/ataques-a-cadeia-de-suprimentos).

## A04. Falhas de criptografia

**Dá errado assim:** senhas guardadas com um resumo rápido, cópia do banco sem cifra, trecho do site ainda em HTTP.
**Sinal:** aparece em revisão e em auditoria. No registro, quase nunca.
**Correção:** [Argon2id](/conceitos/argon2-scrypt-e-bcrypt) para senhas, HTTPS em tudo, chaves fora do código. E o melhor: não guardar o que não precisa.

## A05. Injeção

**Dá errado assim:** o texto digitado pela pessoa é colado dentro de um comando de banco, de página ou de sistema.
**Sinal:** erros de sintaxe no registro da aplicação; alertas do WAF.
**Correção:** separar dado de comando, sempre. Há artigos para [SQL](/conceitos/sql-injection-entender-e-fechar), [XSS](/conceitos/cross-site-scripting-xss) e [comandos](/conceitos/injecao-de-comandos).

## A06. Projeto inseguro

**Dá errado assim:** a regra permite trocar a senha respondendo o nome da mãe. O código faz exatamente o que foi pedido, e o pedido era ruim.
**Sinal:** uso estranho de uma função que está funcionando como projetada.
**Correção:** [modelar ameaças](/conceitos/modelagem-de-ameacas-com-stride) antes de escrever. Nenhum teste de código conserta uma ideia errada.

## A07. Falhas de autenticação

**Dá errado assim:** tentativas de senha sem limite, sessão que nunca vence, recuperação de conta mais fraca do que o login.
**Sinal:** muitas falhas de poucas origens, ou poucas falhas em muitas contas.
**Correção:** [MFA ou passkey](/conceitos/mfa-e-passkeys), limite de tentativas, recusa de senhas vazadas.

## A08. Falhas de integridade

**Dá errado assim:** o sistema aceita uma atualização, um arquivo ou um objeto recebido sem conferir quem fez.
**Sinal:** arquivo publicado diferente do que a esteira gerou.
**Correção:** [assinatura](/conceitos/assinatura-digital) conferida antes de usar; nada de [desserializar](/conceitos/desserializacao-insegura) dado de fora.

## A09. Falhas de registro e alerta

**Dá errado assim:** alguém tentou por três semanas, e o registro ficou em um arquivo que ninguém lê.
**Sinal:** o silêncio. Um mês sem alerta nenhum merece um teste.
**Correção:** escolher [o que registrar](/conceitos/quais-logs-valem-a-pena), mandar para fora da máquina e avisar uma pessoa.

## A10. Condições excepcionais maltratadas

É a novidade, e a menos conhecida. O programa trata bem o caminho feliz e tropeça quando algo falha.

```py permissao.py
class ServicoFora(Exception):
    pass

def consulta_permissao(pessoa, boletim, fora=False):
    if fora:
        raise ServicoFora("tempo esgotado")
    return (pessoa, boletim) in {("rosa", "ana")}

def falha_aberta(pessoa, boletim, fora=False):
    try:
        return consulta_permissao(pessoa, boletim, fora)
    except ServicoFora:
        return True          # "para não atrapalhar a pessoa"

def falha_fechada(pessoa, boletim, fora=False):
    try:
        return consulta_permissao(pessoa, boletim, fora)
    except ServicoFora:
        return False         # na dúvida, não

for fora in (False, True):
    print(f"serviço {'fora do ar' if fora else 'no ar     '}"
          f"  jorge vê o boletim de ana?  aberta: {falha_aberta('jorge', 'ana', fora)}"
          f"  fechada: {falha_fechada('jorge', 'ana', fora)}")
```

O resultado:

```text saída
serviço no ar       jorge vê o boletim de ana?  aberta: False  fechada: False
serviço fora do ar  jorge vê o boletim de ana?  aberta: True  fechada: False
```

Com tudo no ar, as duas versões respondem igual, e os testes passam. Basta o serviço de permissões cair para a primeira liberar o boletim a qualquer um. Chama-se **falhar aberto**. O certo, para acesso, é **falhar fechado**.

## Um defeito, vários itens

O caso acima é A10. O efeito é A01. Se ninguém registrou a queda, é A09. Não perca a tarde discutindo o número. Escreva o que acontece, corrija a raiz e use o código só para agrupar.

- [ ] Uma pergunta por item, respondida para o seu sistema.
- [ ] Teste do que acontece quando cada serviço vizinho cai.
- [ ] Os itens sem dono ganharam um.

> [!nao] Exemplos simplificados
>
> O código roda e mostra a ideia. Uma aplicação real também registra a falha e mostra à pessoa uma mensagem honesta.

> [!atencao] Desligue um serviço de propósito
>
> No ambiente de teste, pare o banco, depois o serviço de permissões, depois o de e-mail. Anote o que o portal faz em cada caso. É o teste mais barato do A10.

## Fontes

- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
- [OWASP: guias rápidos por assunto](https://cheatsheetseries.owasp.org/)
