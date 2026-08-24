package com.carrentalsysbe.repository;

import com.carrentalsysbe.model.PricingRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PricingRuleRepository extends JpaRepository<PricingRule, Long> {
    List<PricingRule> findByActive(boolean active);
    List<PricingRule> findByActiveTrue();
    List<PricingRule> findByRuleType(PricingRule.RuleType ruleType);
}
