> [!definicao]
>
> **Blueprint** é a programação visual da Unreal: caixas ligadas por fios. Ele e o C++ não são rivais. O arranjo usual é escrever uma **classe-mãe em C++** e criar um **Blueprint filho** dela, onde se escolhem a malha, o som e os números.

> [!analogia] A massa e a cobertura
>
> Na pizzaria, a **massa** é feita por quem entende de fermento, de manhã, sempre igual. A **cobertura** é montada na hora, no balcão, e muda a cada pedido. O balconista inventa um sabor novo sem chamar o padeiro. E o padeiro melhora a massa sem redesenhar o cardápio.

```animacao
massa-e-cobertura-cpp
```

## Quem faz o quê

| Melhor em C++ | Melhor em Blueprint |
| --- | --- |
| Regra que precisa estar certa: dano, pontos, salvar | Escolher modelo, som, cor, partículas |
| Laço sobre muitos itens, conta a cada quadro | Sequência de uma cena: abre a porta, toca o som, espera |
| Código lido e revisado no Git, linha por linha | Ajuste que um designer faz sozinho |
| O que vários objetos usam | O que só um objeto tem |

O Blueprint é interpretado: cada caixa custa mais do que a linha equivalente compilada. Para abrir uma porta, ninguém percebe. Para percorrer dez mil itens a cada quadro, aparece.

Outro motivo pesa no dia a dia. Um Blueprint é arquivo binário: duas pessoas que mexem no mesmo não conseguem juntar as mudanças com o Git.

## A classe-mãe deixa furos para preencher

```cpp Porta.h trecho
UCLASS()
class FAISCA_API APorta : public AActor {
  GENERATED_BODY()

public:
  UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Porta")
  int32 BateriasParaAbrir = 3;

  UFUNCTION(BlueprintCallable, Category = "Porta")      // o Blueprint chama o C++
  bool TentarAbrir(int32 Baterias);

protected:
  UFUNCTION(BlueprintImplementableEvent, Category = "Porta")   // o C++ chama o Blueprint
  void AoAbrir();

  UFUNCTION(BlueprintNativeEvent, Category = "Porta")   // há uma versão de reserva
  void AoRecusar(int32 Faltam);

private:
  bool bAberta = false;
};
```

```cpp Porta.cpp trecho
bool APorta::TentarAbrir(int32 Baterias) {
  if (bAberta) return true;
  if (Baterias < BateriasParaAbrir) {
    AoRecusar(BateriasParaAbrir - Baterias);
    return false;
  }
  bAberta = true;
  AoAbrir();                                   // animação, som, luz: lá no Blueprint
  return true;
}

void APorta::AoRecusar_Implementation(int32 Faltam) {
  UE_LOG(LogTemp, Display, TEXT("faltam %d baterias"), Faltam);
}
```

Compile no seu projeto. Os três tipos de função cobrem quase todos os casos:

| Especificador | Quem escreve o corpo | Use quando |
| --- | --- | --- |
| `BlueprintCallable` | O C++ | O Blueprint pede algo à regra |
| `BlueprintImplementableEvent` | O Blueprint | O efeito é todo visual; sem corpo, nada acontece |
| `BlueprintNativeEvent` | Os dois | Há um comportamento padrão, que pode ser trocado |

No `BlueprintNativeEvent`, o corpo em C++ vai na função com `_Implementation` no nome. Você continua **chamando** a versão sem o sufixo.

## Criar o Blueprint filho

**Da classe ao objeto na fase**

```fluxo
Compile o C++ | A classe Porta aparece no editor
Content Browser, botão direito | Blueprint Class, e procure por Porta na lista
BP_Porta | Escolha a malha e mude BateriasParaAbrir
Event Graph, evento Ao Abrir | Ligue uma Timeline que gira a malha e um som
Arraste BP_Porta para a fase | E não a classe C++, que não tem aparência
```

O nome da função aparece separado: `AoAbrir` vira *Ao Abrir*.

## Um bom começo, um bom fim

Para começar uma ideia, o Blueprint é mais rápido: muda e testa sem compilar. Quando ela se firma, os sinais de que é hora de passar para C++ são estes:

```ramos
O gráfico do Blueprint...
Não cabe mais na tela -> Passe a regra para C++
Aparece no topo do Unreal Insights -> Passe a conta para C++
Foi copiado para outro objeto -> Crie um componente em C++
Só escolhe aparência e valores -> Deixe onde está
```

A passagem pode ser por partes. Crie a classe C++, mude a mãe do Blueprint em **Class Settings, Parent Class**, e traga uma função por vez. Cuidado com nomes: se a classe nova tiver uma variável com o mesmo nome de uma do Blueprint, há conflito. Apague a antiga e confira os valores.

> [!atencao] O caminho de arquivo no C++
>
> Escrever `"/Game/Modelos/SM_Porta"` dentro do C++ quebra no dia em que alguém arruma as pastas, e o compilador não avisa. Deixe uma `UPROPERTY` e escolha o arquivo no Blueprint. Lá, o editor acompanha a mudança de lugar.
