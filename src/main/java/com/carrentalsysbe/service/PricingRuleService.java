package com.carrentalsysbe.service;

import com.carrentalsysbe.model.PricingRule;
import com.carrentalsysbe.repository.PricingRuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PricingRuleService {

    private final PricingRuleRepository pricingRuleRepository;

    public List<PricingRule> getAllPricingRules() {
        return pricingRuleRepository.findAll();
    }

    public List<PricingRule> getActivePricingRules() {
        return pricingRuleRepository.findByActive(true);
    }

    public List<PricingRule> getPricingRulesByType(PricingRule.RuleType ruleType) {
        return pricingRuleRepository.findByRuleType(ruleType);
    }

    public PricingRule getPricingRuleById(Long id) {
        return pricingRuleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pricing rule not found with id: " + id));
    }

    public PricingRule createPricingRule(PricingRule rule) {
        return pricingRuleRepository.save(rule);
    }

    public PricingRule updatePricingRule(Long id, PricingRule updatedRule) {
        PricingRule rule = getPricingRuleById(id);
        rule.setName(updatedRule.getName());
        rule.setRuleType(updatedRule.getRuleType());
        rule.setMultiplier(updatedRule.getMultiplier());
        rule.setStartDate(updatedRule.getStartDate());
        rule.setEndDate(updatedRule.getEndDate());
        rule.setDescription(updatedRule.getDescription());
        rule.setActive(updatedRule.isActive());
        return pricingRuleRepository.save(rule);
    }

    public PricingRule toggleActive(Long id) {
        PricingRule rule = getPricingRuleById(id);
        rule.setActive(!rule.isActive());
        return pricingRuleRepository.save(rule);
    }

    public void deletePricingRule(Long id) {
        PricingRule rule = getPricingRuleById(id);
        pricingRuleRepository.delete(rule);
    }
}
