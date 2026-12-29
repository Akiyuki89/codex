> [!definicao]
>
> O **ciclo de vida** de uma conta tem três momentos: a pessoa **entra**, **muda** de função e **sai**. A gestão de identidades, ou **IAM**, cuida para que o acesso acompanhe cada um deles, sem sobrar nem faltar.

> [!analogia] O armário do vestiário
>
> Na natação, cada criança ganha um **armário** com chave. A Lia passou da turma infantil para a juvenil: recebeu um armário maior e **devolveu o antigo**. O Caio mudou de cidade. Se ninguém pedir a chave de volta, o armário fica ocupado, com um tênis velho dentro, e **alguém por aí** ainda consegue abri-lo.

```animacao
armario-do-vestiario-cy
```

## Três momentos

| Momento | Gatilho | O que acontece |
| --- | --- | --- |
| **Entra** | Contrato assinado | Conta criada, papel do cargo, [passkey](/conceitos/passkeys-por-dentro) no primeiro dia |
| **Muda** | Troca de cargo no RH | Papel novo entra, papel antigo **sai** |
| **Sai** | Data de desligamento | Conta desativada **no mesmo dia**, sessões e chaves cortadas |

O segundo é o mais traiçoeiro. Ninguém reclama de acesso a mais. Depois de dez anos e quatro cargos, a pessoa mais antiga da casa pode tudo.

## Comparar as duas listas

De um lado, o RH diz quem trabalha na escola. Do outro, o portal diz quem tem conta. Um programa pequeno compara:

```py ciclo.py (trecho)
def confere(rh: str, sistema: str) -> list[str]:
    pessoas = {p["matricula"]: p for p in csv.DictReader(io.StringIO(rh))}
    achados = []
    for c in csv.DictReader(io.StringIO(sistema)):
        p, papeis = pessoas.get(c["matricula"]), set(c["papeis"].split(";"))
        parada = (HOJE - date.fromisoformat(c["ultimo_uso"])).days
        if p is None:
            achados.append(f"{c['conta']}: sem dono no RH, papéis {sorted(papeis)}, parada há {parada} dias")
        elif p["situacao"] != "ativa":
            achados.append(f"{c['conta']}: pessoa desligada e conta ativa")
        elif sobra := papeis - ESPERADO[p["cargo"]]:
            achados.append(f"{c['conta']}: papel além do cargo: {sorted(sobra)}")
    return achados
```

Com cinco contas fictícias, sobraram quatro perguntas:

```text
rui.lima: papel além do cargo: ['financeiro']
ana.reis: pessoa desligada e conta ativa
leo.dias: papel além do cargo: ['professor']
teste2: sem dono no RH, papéis ['admin'], parada há 302 dias
```

| Achado | O que fazer |
| --- | --- |
| `ana.reis` | Desativar agora, e ver se houve uso depois da saída |
| `teste2` | A pior: administradora, sem dono. Desativar e investigar quem criou |
| `rui.lima` e `leo.dias` | Perguntar ao gestor. Pode ser legítimo, e então merece registro |

O programa aponta, e **uma pessoa decide**. Remover sozinho o papel de quem está fechando a folha de pagamento seria um incidente novo.

## Desligar é mais do que um botão

- [ ] Conta principal desativada, e não apagada, para preservar o histórico
- [ ] **Sessões** abertas encerradas em todos os aparelhos
- [ ] Tokens de acesso pessoal, chaves de API e chaves SSH revogados
- [ ] Contas fora do [login único](/conceitos/login-unico-saml-e-openid-connect), uma a uma
- [ ] Senhas **compartilhadas** que a pessoa conhecia, trocadas
- [ ] Arquivos e tarefas passados a outro responsável
- [ ] Aparelhos devolvidos

A senha compartilhada é a que mais escapa. A do Wi-Fi, a da rede social da escola, a do alarme.

## Automatizar

O caminho comum liga o RH ao provedor de identidade, e o provedor aos sistemas, com um padrão chamado **SCIM**. A demissão registrada às 14h corta os acessos às 14h05, sem chamado.

Se não dá para automatizar tudo, automatize **a conferência**. Rodar a comparação toda segunda-feira já pega o que passou.

## Pessoas que não estão no RH

Estagiários, prestadores, voluntários, o contador. Para todos eles, a conta nasce **com data para morrer**:

```text conta-de-prestador.md
Quem:         prestador da reforma da rede
Responsável:  coordenação de infraestrutura
Acesso:       VPN, só o segmento de testes
Vence em:     05/01/2027, automático
Para renovar: o responsável pede de novo
```

> [!nao] Apagar a conta no primeiro dia
>
> Os registros antigos passam a apontar para um número sem nome, e a investigação de amanhã fica sem resposta. **Desative** primeiro. Apague depois do prazo que a [política de dados](/conceitos/lgpd) definir.

> [!atencao] Nome reaproveitado
>
> A escola teve uma `ana.reis`, e contratou outra Ana Reis. Se a conta nova herda o nome antigo, pode herdar também **permissões** esquecidas em algum sistema. Use um identificador interno que nunca se repete, e trate o nome como enfeite.
