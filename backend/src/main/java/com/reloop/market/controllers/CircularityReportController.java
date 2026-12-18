
package com.reloop.market.controllers;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.reloop.market.dto.CategoryReuseResponse;
import com.reloop.market.services.CircularityReportService;

@RestController
@RequestMapping("/api/reports/circularity")
public class CircularityReportController {

    private final CircularityReportService reportService;

    public CircularityReportController(
            CircularityReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/total-reused")
    public BigDecimal getTotalReusedQuantity() {
        return reportService.getTotalReusedQuantity();
    }

    @GetMapping("/completed-exchanges")
    public Long getCompletedExchangeCount() {
        return reportService.getCompletedExchangeCount();
    }

    @GetMapping("/by-category")
    public List<CategoryReuseResponse> getReusedQuantityByCategory() {
        return reportService.getReusedQuantityByCategory();
    }
}
