package com.yashwanth.librarymanagement.modules.dashboard.cache;

import com.yashwanth.librarymanagement.modules.administration.cache.AdministrationCacheNames;
import org.springframework.cache.CacheManager;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DashboardCacheConfiguration {
    @Bean
    CacheManager cacheManager() {
        return new ConcurrentMapCacheManager(
                DashboardCacheNames.OVERVIEW,
                DashboardCacheNames.KPIS,
                DashboardCacheNames.CHARTS,
                DashboardCacheNames.TRENDS,
                DashboardCacheNames.INSIGHTS,
                DashboardCacheNames.ACTIVITIES,
                AdministrationCacheNames.CONFIGURATION_BY_KEY,
                AdministrationCacheNames.CONFIGURATION_BY_CATEGORY,
                AdministrationCacheNames.SYSTEM_INFO);
    }
}
