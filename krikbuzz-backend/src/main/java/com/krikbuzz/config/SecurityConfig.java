
package com.krikbuzz.config;

import com.krikbuzz.auth.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of("http://localhost:5173", "https://krikbuzz-frontend-one.vercel.app")
        );

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type", "Accept")
        );

        configuration.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .cors(cors ->
                        cors.configurationSource(corsConfigurationSource())
                )

                .csrf(AbstractHttpConfigurer::disable)

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // Public endpoints
                        .requestMatchers(
                                "/api/health",
                                "/api/auth/signup",
                                "/api/auth/login",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // WebSocket handshake (currently public)
                        .requestMatchers("/ws").permitAll()

                        // FAN and ADMIN: authentication profile
                        .requestMatchers("/api/auth/me")
                        .hasAnyRole("FAN", "ADMIN")
                        .requestMatchers("/api/notifications/**")
                        .hasAnyRole("FAN", "ADMIN")

                        // FAN and ADMIN: read operations
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/matches/*/playing-xi/*",
                                "/api/matches",
                                "/api/matches/**",
                                "/api/matches/*/result",
                                "/api/matches/*/summary",
                                "/api/players",
                                "/api/players/*",
                                "/api/teams",
                                "/api/teams/*",
                                "/api/matches/*/predictions/leaderboard",
                                "/api/matches/*/simulation/status"
                        ).hasAnyRole("FAN", "ADMIN")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/matches/*/innings-summaries"
                        ).hasAnyRole("FAN", "ADMIN")
                        // FAN and ADMIN: interactive features
                        .requestMatchers(
                                HttpMethod.POST,

                                "/api/matches/*/chat",
                                "/api/matches/*/chat**",
                                "/api/matches/*/ask",
                                "/api/matches/*/predictions"
                        ).hasAnyRole("FAN", "ADMIN")

                        // Everything else: ADMIN only
                        .anyRequest().hasRole("ADMIN")
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
