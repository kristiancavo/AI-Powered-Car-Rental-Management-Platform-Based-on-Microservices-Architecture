package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.PricingRule;
import com.carrentalsysbe.service.PricingRuleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pricing-rules")
@RequiredArgsConstructor
public class PricingRuleController {

    private final PricingRuleService pricingRuleService;

    @GetMapping
    public ResponseEntity<List<PricingRule>> getAllPricingRules() {
        return ResponseEntity.ok(pricingRuleService.getAllPricingRules());
    }

    @GetMapping("/active")
    public ResponseEntity<List<PricingRule>> getActivePricingRules() {
        return ResponseEntity.ok(pricingRuleService.getActivePricingRules());
    }

    @GetMapping("/type/{ruleType}")
    public ResponseEntity<List<PricingRule>> getPricingRulesByType(@PathVariable PricingRule.RuleType ruleType) {
        return ResponseEntity.ok(pricingRuleService.getPricingRulesByType(ruleType));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PricingRule> getPricingRuleById(@PathVariable Long id) {
        return ResponseEntity.ok(pricingRuleService.getPricingRuleById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PricingRule> createPricingRule(@RequestBody PricingRule rule) {
        return ResponseEntity.ok(pricingRuleService.createPricingRule(rule));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PricingRule> updatePricingRule(
            @PathVariable Long id,
            @RequestBody PricingRule rule) {
        return ResponseEntity.ok(pricingRuleService.updatePricingRule(id, rule));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PricingRule> toggleActive(@PathVariable Long id) {
        return ResponseEntity.ok(pricingRuleService.toggleActive(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deletePricingRule(@PathVariable Long id) {
        pricingRuleService.deletePricingRule(id);
        return ResponseEntity.noContent().build();
    }
}
