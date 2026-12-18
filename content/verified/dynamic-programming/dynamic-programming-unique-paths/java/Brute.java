import java.io.*;
import java.util.*;

public class Brute {
    static int paths(int m, int n, int r, int c) {
        if (r == m - 1 && c == n - 1) return 1;
        int total = 0;
        if (r + 1 < m) total += paths(m, n, r + 1, c);
        if (c + 1 < n) total += paths(m, n, r, c + 1);
        return total;
    }

    static int solve(int m, int n) {
        return paths(m, n, 0, 0);
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(Integer.parseInt(f[0].trim()), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
