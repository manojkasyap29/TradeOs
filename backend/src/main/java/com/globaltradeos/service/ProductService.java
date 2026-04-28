package com.globaltradeos.service;

import com.globaltradeos.entity.Product;
import com.globaltradeos.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public List<Product> findAll() {
        return productRepository.findAll();
    }

    public Optional<Product> findById(Integer id) {
        return productRepository.findById(id);
    }

    public List<Product> findByCategory(String category) {
        return productRepository.findByCategory(category);
    }

    public List<Product> search(String name) {
        return productRepository.findByProductNameContainingIgnoreCase(name);
    }

    public Product save(Product product) {
        return productRepository.save(product);
    }

    public Product update(Integer id, Product updated) {
        return productRepository.findById(id).map(p -> {
            p.setProductName(updated.getProductName());
            p.setCategory(updated.getCategory());
            return productRepository.save(p);
        }).orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
    }

    public void delete(Integer id) {
        productRepository.deleteById(id);
    }
}
