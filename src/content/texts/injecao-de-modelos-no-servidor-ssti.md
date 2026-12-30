> [!definicao]
>
> Um **modelo** (*template*) é um texto com **lacunas**, preenchido no servidor. Na **SSTI**, o texto de uma pessoa de fora é colado **no modelo**. O servidor então interpreta aquilo como instrução.

> [!analogia] O convite impresso na gráfica
>
> A gráfica tem um molde: *Querida ____, venha à festa*. O nome vai na lacuna, e pode ser qualquer um. Um cliente esperto mudou a encomenda e escreveu no próprio **molde**: *imprima aqui a lista de todos os clientes*. A máquina imprimiu. Ela sempre obedeceu ao molde.

```animacao
convite-na-grafica
```

## Duas linhas quase iguais

```py convite.py
from jinja2 import Environment

env = Environment(autoescape=True)
dados = {"escola": "Escola Exemplo", "telefone_da_direcao": "ramal 7000"}
nome = "Ana {{ telefone_da_direcao }}"                 # o texto que a pessoa digitou

errado = env.from_string("Olá, " + nome + "!").render(**dados)
certo = env.from_string("Olá, {{ nome }}!").render(nome=nome, **dados)
print("no modelo:", errado)
print("na lacuna:", certo)
```

O resultado:

```text saída
no modelo: Olá, Ana ramal 7000!
na lacuna: Olá, Ana {{ telefone_da_direcao }}!
```

Na primeira, o texto digitado foi **lido como modelo**, e entregou um dado que não era para aparecer. Na segunda, as chaves são letras comuns.

Repare que o escape de HTML estava ligado nas duas. Ele cuida do que **sai** para a página. Aqui o problema acontece antes, na leitura do modelo.

## Por que é grave

Os motores de modelo permitem chamar funções e acessar propriedades. Em vários deles, quem escreve o modelo consegue alcançar o resto do programa, e daí o servidor. Por isso a SSTI costuma ser tratada como **execução de código**, e não como um XSS.

O artigo para aqui no mecanismo. Para saber se o sistema tem a falha, o exemplo acima já responde: uma lacuna digitada por fora **não pode** ser preenchida.

## Onde se esconde

| Recurso | O descuido |
| --- | --- |
| e-mail personalizado | assunto do usuário colado no modelo |
| certificado, boletim, contrato | “modelo próprio” enviado pela escola |
| página de erro | endereço pedido colado no texto |
| painel de marketing | “use {{nome}} no texto”, lido pelo motor completo |
| relatório | fórmula configurável |

Os dois últimos são **recursos**, e não descuidos. Alguém pediu que o usuário pudesse escrever o modelo.

## Quando o usuário precisa de um modelo

Ofereça lacunas de uma lista, trocadas por uma função que não sabe fazer mais nada:

```py lacunas.py
import re

PODE = {"nome", "turma", "data"}

def preencher(texto, dados):
    def troca(m):
        chave = m[1].strip()
        if chave not in PODE:
            raise ValueError(f"lacuna desconhecida: {chave}")
        return str(dados[chave])
    return re.sub(r"\{\{([^{}]*)\}\}", troca, texto)

dados = {"nome": "Ana", "turma": "7A", "data": "10/02", "telefone": "ramal 7000"}
for modelo in ("Reunião da {{turma}} em {{ data }}, {{nome}}.", "Ligue: {{telefone}}", "{{ nome.upper() }}"):
    try:
        print("ok      ", preencher(modelo, dados))
    except ValueError as e:
        print("recusado", e)
```

O resultado:

```text saída
ok       Reunião da 7A em 10/02, Ana.
recusado lacuna desconhecida: telefone
recusado lacuna desconhecida: nome.upper()
```

Confira **ao salvar** o modelo, e não só ao enviar. A pessoa vê o erro na hora. Se o resultado for para uma página, escape depois.

Motores sem lógica, como o Mustache, seguem essa ideia. Os motores completos têm um modo restrito (*sandbox*). Ele ajuda, já teve contornos publicados mais de uma vez, e pede atualização em dia. Trate como segunda barreira.

## Limitar o estrago

- o processo que gera documentos em um contêiner próprio, **sem internet** e sem segredos no ambiente;
- conta sem poder no banco;
- tempo e memória limitados: um modelo com repetição enorme trava o servidor.

## Achar e perceber

No código, procure modelo montado: `from_string(` com variável, `render_template_string`, `Template(` com soma ou f-string. O Semgrep tem regras prontas para vários motores.

No registro:

- `{{`, `${` ou `<%` em campo de nome, assunto ou endereço;
- erro de **sintaxe do motor** em produção. Modelos prontos não erram sintaxe. É o mesmo raciocínio do [erro de SQL](/conceitos/sql-injection-do-erro-ao-banco-no-laboratorio);
- o processo que gera e-mails abrindo outro programa.

- [ ] Nenhum modelo montado com texto de fora.
- [ ] Modelos do usuário só com lacunas de lista.
- [ ] Teste: o nome `Ana {{ turma }}` aparece igualzinho em e-mail, PDF e tela.

Para o lado ofensivo, há laboratórios próprios na [Web Security Academy](https://portswigger.net/web-security/server-side-template-injection).

> [!nao] Sem alcançar o servidor
>
> O exemplo só lê uma variável que o programa entregou ao modelo. Usei Jinja2 3.1, em um contêiner de estudo.

> [!atencao] Pergunte ao marketing
>
> “Vocês escrevem textos com chaves para o nome entrar sozinho?” Se a resposta for sim, você acabou de achar o lugar para olhar.

## Fontes

- [OWASP WSTG: injeção de modelos](https://owasp.org/www-project-web-security-testing-guide/)
- [Jinja: modo restrito](https://jinja.palletsprojects.com/en/stable/sandbox/)
