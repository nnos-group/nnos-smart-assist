import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import NavigationBar, { ViewportDevice } from "@/components/NavigationBar";
import { PricePresentationScreen } from "@/components/PricePresentationScreen";
import { ClosingScreen } from "@/components/ClosingScreen";
import { RecommendationReasonCard } from "@/components/RecommendationReasonCard";
import { SalesJourneyProvider } from "@/context/SalesJourneyContext";

describe("Novas Funcionalidades: Análise de Estoque, Fechamento e Simulador de Telas", () => {
  it("renderiza botões de simulação de tela (Computador, Tablet, Celular) e dispara onDeviceChange", () => {
    const handleDeviceChange = vi.fn();

    render(
      <NavigationBar
        currentStep={1}
        onBack={vi.fn()}
        onLogout={vi.fn()}
        showBack={true}
        currentDevice="desktop"
        onDeviceChange={handleDeviceChange}
      />
    );

    const desktopBtn = screen.getByRole("button", { name: /computador/i });
    const tabletBtn = screen.getByRole("button", { name: /tablet/i });
    const mobileBtn = screen.getByRole("button", { name: /celular/i });

    expect(desktopBtn).toBeInTheDocument();
    expect(tabletBtn).toBeInTheDocument();
    expect(mobileBtn).toBeInTheDocument();

    fireEvent.click(tabletBtn);
    expect(handleDeviceChange).toHaveBeenCalledWith("tablet");

    fireEvent.click(mobileBtn);
    expect(handleDeviceChange).toHaveBeenCalledWith("mobile");

    fireEvent.click(desktopBtn);
    expect(handleDeviceChange).toHaveBeenCalledWith("desktop");
  });

  it("renderiza a tela de Investimento (Etapa 5) com Análise de Estoque da Concessionária e Botão Direto para Fechamento", () => {
    render(
      <SalesJourneyProvider>
        <PricePresentationScreen />
      </SalesJourneyProvider>
    );

    // Botão Solicitado para ir direto para o fechamento
    const directCloseBtn = screen.getByRole("button", { name: /ir direto para o fechamento/i });
    expect(directCloseBtn).toBeInTheDocument();

    // Painel de Análise de Estoque da Concessionária
    expect(screen.getByText(/Análise de Estoque da Concessionária/i)).toBeInTheDocument();

    // O painel vem recolhido por padrão por sigilo comercial
    expect(screen.queryByText(/Disponível \(≤180d\)/i)).toBeNull();

    // Botão de Exibir Análise de Giro abre os detalhes
    const expandDetailsBtn = screen.getByRole("button", { name: /exibir análise de giro/i });
    expect(expandDetailsBtn).toBeInTheDocument();
    fireEvent.click(expandDetailsBtn);

    // Agora os detalhes das faixas de giro são exibidos
    expect(screen.getByText(/Disponível \(≤180d\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Dormente \(>180d\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Obsoleto \(>1 ano\)/i)).toBeInTheDocument();
    expect(screen.getByText(/10% a 20% OFF/i)).toBeInTheDocument();
    expect(screen.getByText(/25% a 35% OFF/i)).toBeInTheDocument();
    expect(screen.getByText(/Gatilho de Giro:/i)).toBeInTheDocument();
    expect(screen.getAllByText(/⚡ DORMENTE •/i).length).toBeGreaterThan(0);

    // Botão de Recolher fecha novamente
    const collapseDetailsBtn = screen.getByRole("button", { name: /recolher informações/i });
    expect(collapseDetailsBtn).toBeInTheDocument();
    fireEvent.click(collapseDetailsBtn);
    expect(screen.queryByText(/Disponível \(≤180d\)/i)).toBeNull();
  });

  it("limita o desconto do consultor em percentual de acordo com sua alçada máxima (5%)", () => {
    render(
      <SalesJourneyProvider>
        <PricePresentationScreen />
      </SalesJourneyProvider>
    );

    const discountInput = screen.getByLabelText(/Desconto do Consultor \(%\)/i);
    expect(discountInput).toBeInTheDocument();

    // Digita um percentual dentro da alçada (3%)
    fireEvent.change(discountInput, { target: { value: "3" } });
    expect(discountInput).toHaveValue(3);

    // Tenta digitar um percentual acima da alçada de consultor (8%) -> deve limitar ao teto de 5%
    fireEvent.change(discountInput, { target: { value: "8" } });
    expect(discountInput).toHaveValue(5);
  });

  it("renderiza o botão de Enviar Proposta & Visualização 3D ao WhatsApp na etapa de Investimento", () => {
    const originalOpen = window.open;
    window.open = vi.fn();

    render(
      <SalesJourneyProvider>
        <PricePresentationScreen />
      </SalesJourneyProvider>
    );

    const whatsappBtn = screen.getByRole("button", { name: /Enviar Proposta & Visualização 3D ao WhatsApp/i });
    expect(whatsappBtn).toBeInTheDocument();
    fireEvent.click(whatsappBtn);

    expect(window.open).toHaveBeenCalledTimes(1);
    const openedUrl = (window.open as any).mock.calls[0][0];
    const urlObj = new URL(openedUrl);
    const textMessage = urlObj.searchParams.get("text") || "";

    // Frases de efeito comerciais homologadas
    expect(textMessage).toContain("100% Originais & Homologados de Fábrica");
    expect(textMessage).toContain("Garantia Total do Veículo Preservada");
    expect(textMessage).toContain("Valorização Comprovada na Revenda");
    expect(textMessage).toContain("/visualizacao?");

    window.open = originalOpen;
  });

  it("permite remover acessórios selecionados na tela de Investimento", () => {
    render(
      <SalesJourneyProvider>
        <PricePresentationScreen />
      </SalesJourneyProvider>
    );

    // Botões de lixeira nos itens selecionados
    const removeButtons = screen.getAllByTitle(/Remover .* da proposta/i);
    expect(removeButtons.length).toBeGreaterThan(0);

    // Clica no primeiro botão de remoção
    fireEvent.click(removeButtons[0]);
  });

  it("sinaliza itens sem estoque com opacidade no RecommendationReasonCard e na lista de aplicados", () => {
    // Simular acessório sem estoque
    const mockOutOfStockAcc = {
      id: "engate",
      name: "Engate de Reboque Removível Mopar",
      description: "Homologado para reboques",
      price: 2450,
      icon: "🔗",
      selected: true,
      stockStatus: "available" as const,
      stockDays: 40,
      discountPercent: 0,
      category: "utilitário",
      inStock: false,
      stockQuantity: 0,
    };

    const mockRecommendation = {
      accessoryId: "engate",
      accessory: mockOutOfStockAcc,
      tier: "essential" as const,
      matchScore: 90,
      reason: "Item indicado",
      relatedAnswers: [],
      problemSolved: "Trabalho pesado",
      benefitDelivered: "Tração 1.500kg",
      regionalInfluence: "MT",
    };

    const { container } = render(
      <RecommendationReasonCard
        recommendation={mockRecommendation}
        isSelected={true}
        onToggle={vi.fn()}
        onRemoveRequest={vi.fn()}
        onChangeTier={vi.fn()}
      />
    );

    // Deve exibir o aviso de sem estoque
    expect(screen.getByText(/Sem Estoque Local Imediato/i)).toBeInTheDocument();
    expect(screen.getByText(/Encomenda CD/i)).toBeInTheDocument();
    // Card deve ter a classe de opacidade
    expect(container.firstChild).toHaveClass("opacity-60");

    // Deve exibir o botão Solicitar Compra e abrir o pop-up com o aviso de preço de referência
    const purchaseBtn = screen.getByRole("button", { name: /Solicitar Compra/i });
    expect(purchaseBtn).toBeInTheDocument();
    fireEvent.click(purchaseBtn);

    expect(
      screen.getByText(/preço de referência exibido é da última venda, podendo sofrer alterações quando a peça for cadastrada no estoque/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Confirmar Solicitação/i }));
    expect(screen.getByRole("button", { name: /Compra Solicitada/i })).toBeInTheDocument();
  });
});
