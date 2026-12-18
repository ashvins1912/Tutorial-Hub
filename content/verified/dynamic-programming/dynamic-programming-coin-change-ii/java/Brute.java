import java.io.*;
import java.util.*;

public class Brute {
    static int ways(int[] coins, int i, int a) {
        if (a == 0) return 1;
        if (i == coins.length) return 0;
        int total = 0;
        for (int k = 0; k * coins[i] <= a; k++) total += ways(coins, i + 1, a - k * coins[i]);
        return total;
    }

    static int solve(int[] coins, int amount) {
        return ways(coins, 0, amount);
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
            out.append(String.valueOf(solve(ints(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
