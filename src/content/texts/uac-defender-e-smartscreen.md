> [!definicao]
>
> O Windows vem com três barreiras contra programas ruins. O **SmartScreen** olha a **origem** de um arquivo ou site. O **Microsoft Defender Antivírus** olha o **conteúdo** e o comportamento. O **UAC**, o Controle de Conta de Usuário, pergunta antes de entregar o **poder** de administrador.

> [!analogia] As três paradas do aeroporto
>
> No aeroporto há três paradas. No balcão, olham o seu **documento**: você é conhecido, veio de onde? No raio-X, olham **dentro** da mala. E, para entrar na cabine do piloto, não basta ter passado pelas duas: é outra porta, com **outra autorização**. Cada parada pega o que a anterior não vê. Ninguém fecha o raio-X porque o documento estava em ordem.

```animacao
tres-paradas-do-aeroporto-cy
```

## SmartScreen: de onde veio?

Quando você baixa um programa, o SmartScreen compara com duas listas da Microsoft: a dos arquivos **sabidamente ruins** e a dos **conhecidos e muito baixados**. Se está na primeira, avisa que é perigoso. Se é um tipo de arquivo arriscado e **não** está na segunda, avisa que é desconhecido.

O segundo aviso também aparece para programas honestos e novos. Então ele quer dizer “ninguém conhece”, e não “é vírus”. Confira o site oficial e a assinatura antes de insistir.

## Defender: o que ele faz?

O antivírus do Windows trabalha enquanto os arquivos são abertos. Ele usa assinaturas de ameaças conhecidas, observa o comportamento e consulta a nuvem. Se você instala outro antivírus, ele sai da frente. Veja se está bem:

```text PowerShell
Get-MpComputerStatus |
  Select-Object AntivirusEnabled, RealTimeProtectionEnabled, IsTamperProtected,
    AntivirusSignatureLastUpdated
```

Duas opções merecem um minuto seu, em **Segurança do Windows → Proteção contra vírus e ameaças**:

- **Proteção contra adulteração.** Impede que um programa **desligue** o antivírus. É a primeira coisa que muito ataque tenta.
- **Acesso controlado a pastas.** Só programas confiáveis alteram Documentos, Imagens e outras pastas. Ajuda contra o *ransomware*, o programa que embaralha os arquivos e cobra resgate. Pode barrar um programa antigo seu: aí você o libera pelo nome.

## UAC: com que poder?

Mesmo em uma conta de administrador, os programas abrem com o poder de uma pessoa **comum**. Quando um deles precisa de mais, a tela escurece e o UAC pergunta. Ao dizer sim, você entrega a máquina **àquele** programa.

| A janela diz | O que fazer |
| --- | --- |
| Fabricante conhecido, e você acabou de clicar em instalar | Sim |
| Apareceu **sozinha**, sem você pedir | Não. Descubra qual programa pediu |
| “Fabricante desconhecido” em algo que veio por mensagem | Não |

### A novidade: proteção do administrador

O Windows 11 mais recente traz a **Proteção do administrador**. Com ela, o poder não fica guardado na sua conta. A cada pedido, o Windows confere a sua identidade com o **Windows Hello** (rosto, digital ou PIN), cria um acesso de administrador separado, entrega ao programa e o destrói no fim. Ela vem desligada para o público geral. Nas empresas que usam as configurações recomendadas da Microsoft, passou a vir ligada a partir de outubro de 2026.

## E se algo passar?

As três barreiras diminuem a chance, e não a levam a zero. O que salva o dia ruim continua sendo: conta padrão no dia a dia, [correções em dia](/conceitos/atualizacoes-e-correcoes) e uma **cópia dos arquivos** que a máquina não alcança.

- [ ] UAC ligado, no nível de fábrica ou no mais alto
- [ ] Proteção em tempo real e contra adulteração ligadas
- [ ] Assinaturas do antivírus de hoje ou de ontem
- [ ] Ninguém da equipe usa conta de administrador no dia a dia

> [!nao] Criar exceção para o programa funcionar
>
> “Desative o antivírus antes de instalar” é a frase preferida de quem distribui programa adulterado. Se um fornecedor sério pede uma exceção, ela deve ser para **um arquivo**, com data para acabar, e nunca para uma pasta inteira como `C:\`.

> [!atencao] O UAC não é um muro
>
> A Microsoft trata o UAC clássico como uma **conveniência** que ajuda a usar menos poder, e não como barreira garantida entre a pessoa e o administrador. A barreira de verdade é a **conta padrão**, que simplesmente não tem o poder para entregar.
