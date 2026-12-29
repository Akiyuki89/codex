> [!definicao]
>
> **Menor privilégio** é dar a cada pessoa, programa ou máquina **só** o acesso necessário para o trabalho, **só** enquanto durar. Se a conta for roubada, ou se alguém errar, o estrago vai até onde aquele acesso alcança.

> [!analogia] O cartão da cantina
>
> A mãe do Caio não entrega a ele o **cartão do banco**. Entrega o **cartão da cantina**, com **quinze reais por dia**, que só funciona ali. Se ele perder no recreio, perdem-se quinze reais. O Caio não fica ofendido: o cartão paga o lanche do mesmo jeito. E, nas férias, o cartão **para** sozinho.

```animacao
cartao-da-cantina-cy
```

## O portal pedindo ao banco

É comum o portal entrar no banco como **dono de tudo**. Funciona, e ninguém reclama. Fizemos diferente no PostgreSQL 16, com um papel que só lê duas tabelas:

```sql banco.sql (trecho)
CREATE ROLE portal_leitura LOGIN;
GRANT SELECT ON alunos, notas TO portal_leitura;
ALTER TABLE notas ENABLE ROW LEVEL SECURITY;
CREATE POLICY so_as_suas ON notas FOR SELECT TO portal_leitura
  USING (aluno_id = current_setting('portal.aluno_id', true)::int);
```

Não escrevemos nada sobre a tabela `saude`. O que não foi **dado** é negado. Tentando com esse papel:

| Pedido | Resposta real do banco |
| --- | --- |
| Listar os alunos | Lia, Caio |
| Ler a ficha de saúde | `permission denied for table saude` |
| Mudar uma nota | `permission denied for table notas` |
| Apagar a tabela | `must be owner of table alunos` |
| Contar as notas, sem dizer quem é o aluno | `0` |
| Ler as notas como a aluna 1 | Só a dela: Matemática, 8,5 |

A quinta linha é a política de linhas. Se o programador **esquecer** o filtro, a consulta volta vazia, em vez de mostrar a escola inteira.

Ela tem um limite: é a API que diz ao banco quem é o aluno. Se alguém consegue escrever comandos livres por esse papel, pode informar outro número. A regra protege contra o **esquecimento**, e soma com as outras camadas.

## Quem recebe o quê

| Quem | Precisa | Não precisa |
| --- | --- | --- |
| API do portal | Ler alunos e notas | Apagar tabelas, ver saúde |
| API de lançamento, separada | Gravar notas | Mudar cadastros |
| Rotina de backup | Ler tudo, gravar no cofre | **Apagar** backups antigos |
| Professor | As próprias turmas | As turmas dos outros |
| Suporte | Ver se a conta está ativa | Ver a nota |
| Você, administrador | Uma conta comum para o dia a dia | Usar a conta de administrador para ler e-mail |

## Poder com hora para acabar

O acesso “só por hoje” costuma fazer aniversário. Prefira o que expira sozinho:

```text pedido-de-acesso.md
Quem:      bia.costa
O quê:     leitura da tabela notas, turma 401
Por quê:   conferir o fechamento do bimestre
Até:       hoje, 18h (expira sozinho)
Aprovado:  coordenação
```

## Duas pessoas para o que é grave

**Separação de funções**: quem pede não aprova. Quem escreve o código não o publica sozinho. Quem administra o servidor não apaga o registro do que fez.

| Ação | Quem pede | Quem confirma |
| --- | --- | --- |
| Mudar nota depois do fechamento | Professor | Coordenação |
| Exportar todos os cadastros | Secretaria | Direção |
| Apagar um backup | Infraestrutura | Outra pessoa, com espera de 7 dias |
| Trocar a conta bancária de um fornecedor | Financeiro | Outra pessoa, por ligação ao número já cadastrado |

Isso protege contra fraude, e também protege o funcionário **honesto**: ninguém consegue obrigá-lo a fazer algo sozinho.

- [ ] A aplicação não usa o dono do banco
- [ ] Cada serviço tem a própria credencial
- [ ] Existe teste para o que deve ser **negado**
- [ ] Há uma revisão de acessos com data marcada

> [!nao] Copiar o acesso do colega
>
> “Dê para ela o mesmo que ele tem” copia também os restos de três cargos antigos. Comece do papel da função, e acrescente só o que faltar, com motivo.

> [!atencao] Apertado demais também fura
>
> Se pedir acesso leva uma semana, as pessoas emprestam a senha. O pedido legítimo precisa ser **mais fácil** do que o atalho. E tenha uma conta de emergência, guardada, que dispara um alerta quando é usada.
