
package com.reloop.market.services;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.reloop.market.dto.CategoryReuseResponse;
import com.reloop.market.repos.ExchangeRepository;

@Service
public class CircularityReportService {

    private final ExchangeRepository exchangeRepository;

    public CircularityReportService(
            ExchangeRepository exchangeRepository) {
        this.exchangeRepository = exchangeRepository;
    }

    public BigDecimal getTotalReusedQuantity() {
        return exchangeRepository.getTotalReusedQuantity();
    }

    public Long getCompletedExchangeCount() {
        return exchangeRepository.countCompletedExchanges();
    }

    public List<CategoryReuseResponse> getReusedQuantityByCategory() {
        return exchangeRepository.getReusedQuantityByCategory();
    }
}
