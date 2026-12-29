> [!definicao]
>
> Um **KMS**, serviço de gestão de chaves, guarda chaves, usa-as **a pedido** e registra cada uso. Um **HSM** é um equipamento feito para que a chave **nunca saia** de dentro dele. Muitos KMS usam HSMs por baixo.

> [!analogia] O carimbo preso à mesa
>
> Na secretaria, o **carimbo oficial** fica preso à mesa por uma corrente. Você leva o papel **até ele**, a secretária carimba e **anota no caderno**. Ninguém leva o carimbo para casa “só hoje”. Se um dia trocam o carimbo, os papéis antigos continuam valendo, porque o caderno diz **qual** carimbo foi usado em cada um.

```animacao
carimbo-preso-a-mesa-cy
```

## A chave debaixo do tapete

| Onde a chave está | Quem consegue pegar |
| --- | --- |
| No código | Todos com acesso ao repositório, e o histórico inteiro |
| Em um arquivo ao lado do banco | Quem levou o banco |
| Em variável de ambiente | Quem entra no servidor, ou lê um relatório de erro |
| Em um **KMS** | Ninguém pega. Quem tem permissão **usa**, e fica registrado |

## O envelope

Mandar um backup de 50 GB para o KMS cifrar não funciona. A saída é usar **duas** chaves:

**Criptografia de envelope**

```fluxo
Peça ao KMS uma chave de dados
Ele devolve duas versões: aberta e fechada
Cifre o arquivo com a aberta, e apague-a
Guarde a fechada junto do arquivo
Para ler: o KMS abre a fechada, se você puder
```

Simulamos um KMS em Python, com uma classe `Cofre` que usa a chave mestra e não a entrega:

```text
arquivo de 1800016 bytes, chave fechada de 40 bytes, versão 1
depois da troca: versão 2, e o arquivo não foi tocado
abre: ano letivo inteiro
registro: [('backup', 'gerar'), ('rotina-de-troca', 'abrir'), ('restauracao', 'abrir')]
```

Trocamos a chave **mestra**, e só os **40 bytes** foram refeitos. O arquivo de 1,8 MB ficou onde estava. Com 50 GB, seria igual.

A última linha é metade do valor de um KMS. “Quem abriu as fichas de saúde em março?” tem resposta.

## A chave que não sai

Usamos o **SoftHSM**, um HSM de mentira, feito em software, para testes. Criamos uma chave de assinatura dentro dele:

```text pkcs11-tool --keypairgen (resumido)
Private Key Object; EC
  label:      boletim
  Access:     sensitive, always sensitive, never extractable, local
```

Depois, um programa pediu uma assinatura, e pediu também a **própria chave**:

```text
a chave se chama boletim e assina 64 bytes
pedi o valor da chave: o cofre recusou, atributo sensível
```

Um invasor nesse servidor consegue **usar** a chave enquanto estiver lá. Levá-la embora, não. E o uso aparece no registro. Em um HSM de verdade, a barreira é também física.

## Trocar chaves

| Motivo | O que fazer |
| --- | --- |
| Rotina, uma vez por ano | Nova versão da mestra. As antigas só **abrem** |
| Alguém com acesso saiu | Trocar a credencial de acesso, e avaliar a chave |
| Suspeita de vazamento da chave de dados | Cifrar **de novo** os arquivos |

A diferença entre a primeira linha e a terceira confunde muita gente. Girar a mestra não protege arquivos cuja chave de **dados** já vazou.

## Quem pode o quê

| Papel | Usar para fechar | Usar para abrir | Administrar | Apagar |
| --- | --- | --- | --- | --- |
| Rotina de backup | Sim | Não | Não | Não |
| Restauração | Não | Sim | Não | Não |
| Equipe de segurança | Não | Não | Sim | Com duas pessoas |

O backup só **fecha**. Se a máquina dele for invadida, os backups antigos continuam ilegíveis.

Para os serviços reais, veja [Cloud KMS](/conceitos/cloud-kms) e [Azure Key Vault](/conceitos/azure-key-vault). As recomendações gerais estão na [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html).

- [ ] Nenhuma chave no repositório, nem no histórico
- [ ] Cada dado guarda a **versão** da chave usada
- [ ] Há alerta para uso fora do horário ou em volume estranho
- [ ] Restaurei um backup usando só o que está documentado

> [!nao] Guardar a única cópia da chave no que ela protege
>
> A chave do backup, salva dentro do backup, é um cofre com a chave trancada dentro. Teste a restauração em uma máquina **vazia**: é ali que essa surpresa aparece.

> [!atencao] Apagar não tem volta
>
> Uma chave destruída leva junto tudo o que fechou. Os KMS impõem uma espera de dias por isso. Primeiro **desative**, observe os erros por algumas semanas, e só então apague. O lado bom: destruir a chave é um jeito rápido de eliminar dados de uma vez.
