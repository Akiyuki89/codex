> [!definicao]
>
> **Mapear uma aplicação** é listar tudo o que ela recebe: endereços, métodos, campos, arquivos e papéis de usuário. É o que permite dizer “testamos **tudo**” sem mentir.

> [!analogia] O mapa do supermercado feito a pé
>
> O folheto mostra os corredores. Andando, você acha uma porta que dá no depósito e um freezer que saiu do folheto há dois anos, ainda ligado. E a câmera mostra gente entrando por uma porta que nem você nem o folheto tinham visto.

```animacao
mapa-do-supermercado
```

## Três listas

| Fonte | Mostra | Não mostra |
| --- | --- | --- |
| **código** | o que foi escrito | o que o servidor de entrada acrescenta |
| **navegação** | o que as telas usam | telas de outros papéis |
| **registro** | o que é pedido de verdade | o que ninguém pediu ainda |

Quem testa de fora tem só a segunda, e a completa com [tentativas](/conceitos/ffuf-e-listas-de-palavras). Você tem as três.

## Cruzar

Um portal pequeno. As rotas do código, as que a navegação alcançou e as do registro do servidor:

```text codigo.txt
GET /
GET /boletins/{id}
PUT /boletins/{id}
GET /horario
POST /entrar
GET /exportar/turma/{id}
GET /v1/boletins/{id}
```

```text navegacao.txt
GET /
GET /boletins/501
GET /horario
POST /entrar
PUT /boletins/501
```

```text registro.txt
GET / 200
GET /boletins/501 200
GET /boletins/502 200
PUT /boletins/501 200
GET /horario 200
POST /entrar 200
GET /v1/boletins/77 200
GET /status-servidor 200
GET /wp-login.php 404
```

```py cruza.py
import re

def forma(linha):
    metodo, caminho = linha.split()[:2]
    return metodo + " " + re.sub(r"/\d+", "/{id}", caminho)

codigo = {forma(l) for l in open("codigo.txt")}
nav = {forma(l) for l in open("navegacao.txt")}
reg = {forma(l) for l in open("registro.txt") if l.split()[2] != "404"}

print(f"{'rota':<30}código tela registro")
for r in sorted(codigo | nav | reg, key=lambda r: r.split()[1]):
    c, n, g = r in codigo, r in nav, r in reg
    obs = ""
    if not c:
        obs = "de onde vem? Não está no código"
    elif g and not n:
        obs = "sem tela, e alguém usa"
    elif not g:
        obs = "sem uso: precisa existir?"
    print(f"{r:<30}{'x' if c else '-':^6} {'x' if n else '-':^4} {'x' if g else '-':^8} {obs}")
```

O resultado:

```text saída
rota                          código tela registro
GET /                           x     x      x     
GET /boletins/{id}              x     x      x     
PUT /boletins/{id}              x     x      x     
POST /entrar                    x     x      x     
GET /exportar/turma/{id}        x     -      -     sem uso: precisa existir?
GET /horario                    x     x      x     
GET /status-servidor            -     -      x     de onde vem? Não está no código
GET /v1/boletins/{id}           x     -      x     sem tela, e alguém usa
```

Três conversas saem daí:

- `/status-servidor` **não está no código**. É do servidor web, ligado em alguma instalação antiga. Mostra pedidos em andamento a quem abrir.
- `/v1/boletins` não tem mais tela, e **alguém usa**. Recebeu as últimas correções?
- `/exportar/turma` não foi pedida nunca. Código que ninguém usa e que exporta uma turma inteira: ou some, ou ganha dono.

## Além do endereço

Para cada rota, o mapa útil tem mais colunas:

```text rotas.csv
rota,quem_pode,dado,entrada,altera
GET /boletins/{id},o próprio aluno; professor da turma,notas,id,nao
PUT /boletins/{id},professor da turma,notas,id; nota,sim
GET /exportar/turma/{id},coordenação,notas e nomes,id,nao
```

A coluna **quem pode** vira diretamente a [matriz de testes](/conceitos/testar-apis). Se ninguém souber preencher uma linha, achou-se um problema antes de testar.

Não esqueça as entradas que não são tela: envio de arquivo, webhook de pagamento, tarefa noturna que lê planilha, mensagem de fila.

## Manter vivo

- [ ] Lista de rotas gerada pelo próprio programa, em cada versão.
- [ ] A esteira **falha** se surgir rota sem “quem pode”.
- [ ] Comparação mensal com o registro.
- [ ] Rotas de administração e de estado, só na rede interna.
- [ ] Versão antiga da API com data para morrer, avisada a quem usa.

Quase todo framework lista rotas com um comando: `php artisan route:list`, `flask routes`, o Actuator do Spring. Guarde a saída no Git. A diferença entre duas versões é o que precisa ser testado nesta semana.

## Do lado de quem vigia

Pedidos a rotas que **não existem** são o ruído do dia. Mais interessante é um pedido **bem-sucedido** a uma rota que não está no mapa. Com a lista em mãos, isso vira uma regra de uma linha, e quase não erra.

> [!nao] Portal de exemplo
>
> As listas são inventadas, e o cruzamento rodou sobre elas. Nenhum site foi percorrido.

> [!atencao] Peça a lista hoje
>
> Rode o comando de rotas do sistema da escola e conte. Quase todo mundo erra o número pela metade.

## Fontes

- [OWASP WSTG: mapear a aplicação](https://owasp.org/www-project-web-security-testing-guide/)
- [OWASP API9: inventário inadequado](https://owasp.org/API-Security/editions/2023/en/0xa9-improper-inventory-management/)
