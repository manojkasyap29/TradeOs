package com.globaltradeos.repository;

import com.globaltradeos.entity.Port;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PortRepository extends JpaRepository<Port, Integer> {

    List<Port> findByCountry_CountryId(Integer countryId);
    List<Port> findByTransportType(String transportType);
}
