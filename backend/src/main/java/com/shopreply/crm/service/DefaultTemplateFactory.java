package com.shopreply.crm.service;

import com.shopreply.crm.entity.MessageTemplate;
import com.shopreply.crm.entity.TemplateCategory;
import com.shopreply.crm.entity.Workspace;
import java.util.List;

public final class DefaultTemplateFactory {
    private DefaultTemplateFactory() {
    }

    public static List<MessageTemplate> createFor(Workspace workspace) {
        return List.of(
                new MessageTemplate(
                        workspace,
                        "Sipariş onayı",
                        TemplateCategory.ORDER_CONFIRMATION,
                        "Merhaba {{customerName}}, siparişiniz alındı. Sipariş kodunuz: {{orderCode}}. Toplam tutar: {{totalAmount}} TL. Teşekkürler - {{businessName}}"),
                new MessageTemplate(
                        workspace,
                        "Ödeme hatırlatma",
                        TemplateCategory.PAYMENT_REMINDER,
                        "Merhaba {{customerName}}, {{orderCode}} numaralı siparişiniz için ödeme bekleniyor. Toplam tutar: {{totalAmount}} TL. Ödeme sonrası dekontu buradan iletebilirsiniz. - {{businessName}}"),
                new MessageTemplate(
                        workspace,
                        "Sipariş hazır",
                        TemplateCategory.ORDER_READY,
                        "Merhaba {{customerName}}, {{orderCode}} numaralı siparişiniz hazır. Teslimat/adres bilgisi için size buradan ulaşacağız. - {{businessName}}"),
                new MessageTemplate(
                        workspace,
                        "Teslimat bilgilendirme",
                        TemplateCategory.DELIVERY_UPDATE,
                        "Merhaba {{customerName}}, {{orderCode}} numaralı siparişiniz teslimata hazırlanıyor. Teslimat adresiniz: {{deliveryAddress}} - {{businessName}}"),
                new MessageTemplate(
                        workspace,
                        "Teşekkür mesajı",
                        TemplateCategory.THANK_YOU,
                        "Merhaba {{customerName}}, bizi tercih ettiğiniz için teşekkür ederiz. Siparişinizle ilgili bir sorun olursa bize buradan yazabilirsiniz. - {{businessName}}"));
    }
}
